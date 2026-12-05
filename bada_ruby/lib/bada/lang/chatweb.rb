# frozen_string_literal: true

require "socket"
require "json"
require "digest"
require "fileutils"
require "open3"
require "uri"
require "net/http"
require_relative "tuple"
require_relative "dialect"
require_relative "reviser"

module Bada
  module Lang
    # ChatWeb — the native (host) layer under the Bada chat system.
    #
    # The chat application itself is written in Bada (bada/app/chat.bada, on
    # top of bada/std/chat.bada). This file only supplies what a language
    # cannot do by itself, and bakes it into a language variant with the
    # Reviser:
    #
    #   Bada::Lang::ChatWeb.dialect(dir: "data")   # => the "bada-chat" 亜種
    #
    #   Http    a port-bound HTTP server (GET / POST / DELETE, forms, uploads)
    #   Re      regular expressions (the comment rewriter)
    #   Ledger  an append-only, hash-chained log of immutable tuples
    #   Blob    a write-once content-addressed store (PDF / source code)
    #   Ref     reference engine: uploaded material feeds the OmegaChat 分派
    #   Html / Sys  escaping, time, configuration
    #
    # Pure Ruby standard library; no gems.
    module ChatWeb
      MAX_BODY = 32 * 1024 * 1024       # largest accepted request body
      MAX_HEADER = 64 * 1024
      REGEX_TIMEOUT = 2.0               # seconds, guards against ReDoS
      IO_TIMEOUT = 15                   # seconds per socket read

      class HttpError < StandardError
        attr_reader :status
        def initialize(status, msg) = (@status = status; super(msg))
      end

      # ------------------------------------------------------------------
      # Ledger — append-only history of tuples. There is no update and no
      # delete: a rewrite or a deletion is itself a new tuple appended to
      # the end. Every entry is chained to the previous one by SHA-256, so a
      # ledger file edited by hand no longer verifies.
      # ------------------------------------------------------------------
      class Ledger
        GENESIS = "0" * 64

        attr_reader :path

        def initialize(path)
          @path = path
          @rows = []        # Tuple(seq, hash, event-tuple)
          @mutex = Mutex.new
          load
        end

        def size = @rows.length
        def rows = @rows.dup
        def head = @rows.empty? ? GENESIS : @rows.last[1]

        # Append one event tuple; returns its sequence number (1-based id).
        def append(event)
          raise "Ledger.append: tuple が必要です" unless event.is_a?(Tuple)
          event.each do |e|
            next if e.nil? || e == true || e == false || e.is_a?(Numeric) || e.is_a?(String)
            raise "Ledger.append: tuple の要素は 文字列/数値/真偽/nil のみ (#{e.class})"
          end
          @mutex.synchronize do
            seq = @rows.length + 1
            json = JSON.generate(event.to_a)
            hash = Digest::SHA256.hexdigest("#{head}\n#{json}")
            if @path
              File.open(@path, "a") do |f|
                f.flock(File::LOCK_EX)
                f.puts(JSON.generate({ "seq" => seq, "prev" => head, "hash" => hash, "t" => event.to_a }))
                f.fsync
              end
            end
            @rows << Tuple.of([seq, hash, event])
            seq
          end
        end

        # Recompute the whole hash chain.
        def verify
          prev = GENESIS
          @rows.each_with_index do |row, i|
            return false unless row[0] == i + 1
            return false unless row[1] == Digest::SHA256.hexdigest("#{prev}\n#{JSON.generate(row[2].to_a)}")
            prev = row[1]
          end
          true
        end

        private

        def load
          return unless @path && File.file?(@path)
          File.foreach(@path, encoding: "UTF-8") do |line|
            next if line.strip.empty?
            rec = JSON.parse(line)
            @rows << Tuple.of([rec["seq"], rec["hash"], Tuple.of(rec["t"])])
          end
          raise "Ledger: #{@path} のハッシュ連鎖が壊れています（履歴が外部で書き換えられました）" unless verify
        end
      end

      # ------------------------------------------------------------------
      # BlobStore — write-once, content-addressed storage for uploads. The
      # key is the SHA-256 of the bytes, so identical uploads share one blob
      # and a stored blob can never be overwritten with different content.
      # ------------------------------------------------------------------
      class BlobStore
        def initialize(dir)
          @dir = dir
          @mem = {}
          @text = {}
          FileUtils.mkdir_p(@dir) if @dir
        end

        def put(bytes)
          bytes = bytes.to_s.b
          sha = Digest::SHA256.hexdigest(bytes)
          if @dir
            file = File.join(@dir, sha)
            unless File.file?(file)
              File.binwrite(file, bytes)
              File.chmod(0o444, file)
            end
          else
            @mem[sha] ||= bytes
          end
          sha
        end

        def path(sha)
          return nil unless @dir && sha.to_s.match?(/\A\h{64}\z/)
          file = File.join(@dir, sha)
          File.file?(file) ? file : nil
        end

        def get(sha)
          return @mem[sha] unless @dir
          (file = path(sha)) ? File.binread(file) : nil
        end

        def exist?(sha) = !get(sha).nil?

        # Text view of a blob for reading / searching / reference:
        # PDFs go through pdftotext (when installed); other files are decoded
        # as UTF-8 (falling back to Shift_JIS / EUC-JP). Binary -> nil.
        def text(sha)
          return @text[sha] if @text.key?(sha)
          bytes = get(sha)
          @text[sha] = bytes.nil? ? nil : extract_text(sha, bytes)
        end

        def pdf?(sha)
          b = get(sha)
          !b.nil? && b.start_with?("%PDF".b)
        end

        private

        def extract_text(sha, bytes)
          return pdf_text(sha, bytes) if bytes.start_with?("%PDF".b)
          return nil if bytes.include?("\x00".b)
          utf = bytes.dup.force_encoding("UTF-8")
          return utf if utf.valid_encoding?
          %w[Shift_JIS EUC-JP].each do |enc|
            s = bytes.dup.force_encoding(enc)
            return s.encode("UTF-8") if s.valid_encoding?
          rescue EncodingError
            next
          end
          utf.scrub("?")
        end

        def pdf_text(sha, bytes)
          file = path(sha)
          tmp = nil
          unless file
            require "tempfile"
            tmp = Tempfile.new(["bada", ".pdf"], binmode: true)
            tmp.write(bytes)
            tmp.close
            file = tmp.path
          end
          out, status = Open3.capture2("pdftotext", "-enc", "UTF-8", "-layout", file, "-", err: File::NULL)
          return nil unless status.success?
          out.force_encoding("UTF-8").scrub("?")
        rescue Errno::ENOENT
          nil # pdftotext not installed: the PDF is still stored and downloadable
        ensure
          tmp&.unlink
        end
      end

      # ------------------------------------------------------------------
      # HttpServer — a small HTTP/1.1 server on a TCP port. One thread per
      # connection for I/O; the handler (the Bada program) runs under a lock,
      # since the interpreter is single-threaded.
      # ------------------------------------------------------------------
      class HttpServer
        STATUS = { 200 => "OK", 201 => "Created", 303 => "See Other", 400 => "Bad Request",
                   403 => "Forbidden", 404 => "Not Found", 405 => "Method Not Allowed",
                   408 => "Request Timeout", 413 => "Payload Too Large",
                   500 => "Internal Server Error" }.freeze

        attr_reader :port, :host

        def initialize(host, port, blobs: nil, &handler)
          @host = host
          @handler = handler
          @blobs = blobs
          @lock = Mutex.new
          @server = TCPServer.new(host, port)
          @port = @server.addr[1]
          @running = true
        end

        # Blocking accept loop.
        def run
          while @running
            begin
              sock = @server.accept
            rescue IOError, Errno::EBADF
              break
            end
            Thread.new(sock) { |s| serve(s) }
          end
        end

        # Run a block of outbound I/O without holding the interpreter lock, so
        # two nodes fetching from each other at the same moment cannot deadlock.
        def unlocked
          return yield unless @lock.owned?
          @lock.unlock
          begin
            yield
          ensure
            @lock.lock
          end
        end

        def stop
          @running = false
          @server.close
        rescue IOError
          nil
        end

        private

        def serve(sock)
          req = read_request(sock)
          res = @lock.synchronize { @handler.call(req) }
          write_response(sock, res)
        rescue HttpError => e
          write_response(sock, error_page(e.status, e.message))
        rescue StandardError => e
          write_response(sock, error_page(500, "#{e.class}: #{e.message}"))
        ensure
          sock.close rescue nil
        end

        def error_page(status, msg)
          { "status" => status, "type" => "text/plain; charset=utf-8", "body" => "#{status} #{STATUS[status]}\n#{msg}\n" }
        end

        def read_line(sock)
          raise HttpError.new(408, "timeout") unless sock.wait_readable(IO_TIMEOUT)
          line = sock.gets("\n", MAX_HEADER)
          raise HttpError.new(400, "empty request") if line.nil?
          line
        end

        def read_request(sock)
          method, target, = read_line(sock).split(" ", 3)
          raise HttpError.new(400, "bad request line") unless method && target
          headers = {}
          total = 0
          loop do
            line = read_line(sock)
            total += line.bytesize
            raise HttpError.new(400, "headers too large") if total > MAX_HEADER
            break if line.strip.empty?
            k, v = line.split(":", 2)
            headers[k.strip.downcase] = v.to_s.strip
          end

          len = headers["content-length"].to_i
          raise HttpError.new(413, "本文は #{MAX_BODY / 1024 / 1024}MB までです") if len > MAX_BODY
          body = +"".b
          while body.bytesize < len
            raise HttpError.new(408, "timeout") unless sock.wait_readable(IO_TIMEOUT)
            chunk = sock.readpartial([len - body.bytesize, 65_536].min)
            body << chunk
          end

          path, qs = target.split("?", 2)
          req = {
            "method" => method.upcase,
            "path" => utf8(URI.decode_www_form_component(path)),
            "query" => parse_urlencoded(qs.to_s),
            "form" => {},
            "files" => [],
            "headers" => headers,
            "type" => headers["content-type"].to_s,
            "body" => body,
            "text" => utf8(body)
          }
          parse_body(req)
          check_origin(req)
          # browsers' <form> can only GET / POST: `_method=DELETE` upgrades it
          override = req["form"]["_method"].to_s.upcase
          req["method"] = override if req["method"] == "POST" && %w[DELETE PUT PATCH].include?(override)
          req
        rescue EOFError, Errno::ECONNRESET
          raise HttpError.new(400, "connection closed")
        end

        # Refuse state-changing requests that come from another web origin.
        def check_origin(req)
          return if %w[GET HEAD].include?(req["method"])
          origin = req["headers"]["origin"]
          return if origin.nil? || origin.empty?
          host = begin
            u = URI.parse(origin)
            u.port && u.port != u.default_port ? "#{u.host}:#{u.port}" : u.host
          rescue URI::InvalidURIError
            nil
          end
          raise HttpError.new(403, "cross-origin request refused") unless host && host == req["headers"]["host"]
        end

        def parse_body(req)
          type = req["type"]
          if type.start_with?("application/x-www-form-urlencoded")
            req["form"] = parse_urlencoded(req["body"])
          elsif type.start_with?("multipart/form-data")
            m = type.match(/boundary=("?)([^";]+)\1/) or raise HttpError.new(400, "multipart boundary missing")
            parse_multipart(req, m[2])
          end
        end

        # Tolerant form decoding: a field that is not cleanly percent-encoded
        # (raw UTF-8 from a hand-written client) is taken as it is.
        def parse_urlencoded(s)
          s.to_s.b.split("&").each_with_object({}) do |pair, h|
            next if pair.empty?
            k, v = pair.split("=", 2).map do |part|
              URI.decode_www_form_component(part.to_s)
            rescue ArgumentError
              part.to_s.tr("+", " ")
            end
            h[utf8(k)] = utf8(v)
          end
        end

        def parse_multipart(req, boundary)
          delim = "--#{boundary}".b
          req["body"].split(delim).each do |part|
            part = part.sub(/\A\r\n/n, "")
            next if part.empty? || part.start_with?("--".b)
            head, data = part.split("\r\n\r\n".b, 2)
            next if data.nil?
            data = data.sub(/\r\n\z/n, "")
            disp = head.lines.find { |l| l =~ /\Acontent-disposition:/in }.to_s
            name = disp[/\bname="([^"]*)"/n, 1]
            next if name.nil?
            name = utf8(name)
            filename = disp[/\bfilename="([^"]*)"/n, 1]
            if filename
              next if filename.empty? && data.empty?
              ctype = head.lines.find { |l| l =~ /\Acontent-type:/in }.to_s.split(":", 2)[1].to_s.strip
              req["files"] << {
                "field" => name,
                "filename" => File.basename(utf8(filename).tr("\\", "/")),
                "type" => ctype.empty? ? "application/octet-stream" : utf8(ctype),
                "size" => data.bytesize,
                "data" => data
              }
            else
              req["form"][name] = utf8(data)
            end
          end
        end

        def utf8(s)
          s = s.to_s.dup.force_encoding("UTF-8")
          s.valid_encoding? ? s : s.scrub("?")
        end

        def write_response(sock, res)
          res = { "status" => 500, "type" => "text/plain; charset=utf-8", "body" => "handler returned no response" } unless res.is_a?(Hash)
          status = (res["status"] || 200).to_i
          body = if res["blob"] && @blobs
                   @blobs.get(res["blob"].to_s) || (status = 404; "not found")
                 else
                   res["body"].to_s
                 end
          body = body.b
          head = +"HTTP/1.1 #{status} #{STATUS[status] || 'OK'}\r\n"
          head << "Content-Type: #{clean(res['type'] || 'text/html; charset=utf-8')}\r\n"
          head << "Content-Length: #{body.bytesize}\r\n"
          head << "Location: #{clean(res['location'])}\r\n" if res["location"]
          if res["download"]
            name = URI.encode_www_form_component(res["download"].to_s).gsub("+", "%20")
            kind = res["inline"] ? "inline" : "attachment"
            head << "Content-Disposition: #{kind}; filename*=UTF-8''#{name}\r\n"
            head << "Content-Security-Policy: sandbox\r\n"
          else
            # the pages are script-free; forbid anything an upload could smuggle in
            head << "Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'\r\n"
          end
          head << "X-Content-Type-Options: nosniff\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n"
          sock.write(head)
          sock.write(body)
        rescue Errno::EPIPE, Errno::ECONNRESET, IOError
          nil
        end

        def clean(v) = v.to_s.delete("\r\n")
      end

      # ------------------------------------------------------------------
      # the "bada-chat" language variant
      # ------------------------------------------------------------------
      module_function

      def html_escape(s)
        s.to_s.gsub(/[&<>"']/, "&" => "&amp;", "<" => "&lt;", ">" => "&gt;", '"' => "&quot;", "'" => "&#x27;")
      end

      def regex(pattern, flags = "")
        opts = 0
        opts |= Regexp::IGNORECASE if flags.to_s.include?("i")
        opts |= Regexp::MULTILINE if flags.to_s.include?("m")
        opts |= Regexp::EXTENDED if flags.to_s.include?("x")
        Regexp.new(pattern.to_s, opts, timeout: REGEX_TIMEOUT)
      rescue RegexpError => e
        raise HttpError.new(400, "正規表現エラー: #{e.message}")
      end

      def guard_regex
        yield
      rescue Regexp::TimeoutError
        raise HttpError.new(400, "正規表現がタイムアウトしました（パターンを単純にしてください）")
      end

      # Fork the chat variant from `parent` with the Reviser.
      #
      #   dir   data directory (ledger.jsonl + blobs/). nil = in-memory only.
      #   port / host   defaults for Http.serve
      #   on_listen     ->(server) called once the port is bound (tests / CLI)
      #   zone / knot   this node's zone:// name and the knot its key comes from
      #   peers         { "zone-name" => ["host:port", "knot"] } — the other nodes
      def dialect(dir: nil, port: 4567, host: "127.0.0.1", on_listen: nil, parent: Dialect.base, name: "bada-chat",
                  zone: "chat.or.jp", knot: "trefoil", peers: {})
        FileUtils.mkdir_p(dir) if dir
        ledger = Ledger.new(dir && File.join(dir, "ledger.jsonl"))
        blobs = BlobStore.new(dir && File.join(dir, "blobs"))
        config = { "port" => port.to_i, "host" => host.to_s, "dir" => dir.to_s,
                   "zone" => zone.to_s, "knot" => knot.to_s, "peers" => peers }
        server = nil
        cw = self

        Reviser.fork(name: name, parent: parent) do
          note "chat: tuple ledger (append-only) + HTTP POST/DELETE + regex reviser + blob store"

          # --- plain builtins the chat program is written with -------------
          builtin("join") { |arr, sep = ""| arr.map { |x| Bada::Lang::Kernel.stringify(x) }.join(sep.to_s) }
          builtin("split") { |s, sep = "\n"| s.to_s.split(sep.to_s, -1) }
          builtin("trim") { |s| s.to_s.strip }
          builtin("downcase") { |s| s.to_s.downcase }
          builtin("substr") { |s, from, n = nil| n.nil? ? s.to_s[from.to_i..].to_s : s.to_s[from.to_i, n.to_i].to_s }
          builtin("starts_with") { |s, pre| s.to_s.start_with?(pre.to_s) }
          builtin("ends_with") { |s, suf| s.to_s.end_with?(suf.to_s) }
          builtin("num") { |s| s.to_s =~ /\A\s*-?\d+\s*\z/ ? s.to_i : nil }
          builtin("get") { |h, k, default = nil| h.is_a?(Hash) && h.key?(k) ? h[k] : default }
          builtin("has_key") { |h, k| h.is_a?(Hash) && h.key?(k) }
          builtin("put") do |h, k, v|
            raise Bada::Lang::ImmutableError, "put" if h.frozen?
            h[k] = v
            h
          end
          builtin("reverse") { |arr| arr.reverse }
          # zone:// works on UTF-16 code units (as the ultra-network runtime does)
          builtin("codes") { |s| s.to_s.encode("UTF-16LE").unpack("v*") }
          builtin("from_codes") { |a| a.map(&:to_i).pack("v*").force_encoding("UTF-16LE").encode("UTF-8", invalid: :replace, undef: :replace) }
          builtin("f5") { |x| format("%.5f", x) }
          builtin("rand") { ::Kernel.rand }

          extension("ChatWeb") do |interp|
            interp.register_module("Html",
              "esc" => ->(s) { cw.html_escape(s) },
              "url" => ->(s) { URI.encode_www_form_component(s.to_s) })

            interp.register_module("Json",
              "dump" => ->(v) { JSON.generate(v) },
              "parse" => lambda { |s|
                begin
                  JSON.parse(s.to_s)
                rescue JSON::ParserError
                  nil
                end
              })

            # Net — HTTP to the *configured* peers only (addressed by zone name,
            # never by a caller-supplied URL). Returns [status, body] or nil.
            call_peer = lambda do |zone_name, path, body|
              addr = config["peers"][zone_name.to_s]&.first
              next nil unless addr && path.to_s.start_with?("/")
              h, prt = addr.split(":", 2)
              io = lambda do
                http = Net::HTTP.new(h, prt.to_i)
                http.open_timeout = 2
                http.read_timeout = 8
                res = body.nil? ? http.get(path.to_s) : http.post(path.to_s, body.to_s, "Content-Type" => "application/json")
                [res.code.to_i, res.body.to_s.force_encoding("UTF-8").scrub("?")]
              rescue SystemCallError, IOError, Timeout::Error, Net::ProtocolError, SocketError
                nil
              end
              server ? server.unlocked(&io) : io.call
            end
            interp.register_module("Net",
              "get" => ->(zone_name, path) { call_peer.call(zone_name, path, nil) },
              "post" => ->(zone_name, path, body) { call_peer.call(zone_name, path, body) })

            interp.register_module("Sys",
              "now" => -> { Time.now.strftime("%Y-%m-%d %H:%M:%S") },
              "config" => ->(k, default = nil) { config.fetch(k.to_s, default) },
              "sha" => ->(s) { Digest::SHA256.hexdigest(s.to_s.b) })

            # Re — regular expressions. `flags`: i (大小無視) m (. が改行に一致) x
            interp.register_module("Re",
              "test" => ->(s, pat, fl = "") { cw.guard_regex { cw.regex(pat, fl).match?(s.to_s) } },
              # match -> [whole, group1, ...] or nil
              "match" => ->(s, pat, fl = "") { cw.guard_regex { cw.regex(pat, fl).match(s.to_s)&.to_a } },
              "scan" => ->(s, pat, fl = "") { cw.guard_regex { s.to_s.scan(cw.regex(pat, fl)).map { |m| m.is_a?(Array) ? m : [m] } } },
              "count" => ->(s, pat, fl = "") { cw.guard_regex { s.to_s.scan(cw.regex(pat, fl)).length } },
              # sub: first match only / gsub: every match. \1 \2 … backreferences work.
              "sub" => ->(s, pat, rep, fl = "") { cw.guard_regex { s.to_s.sub(cw.regex(pat, fl), rep.to_s) } },
              "gsub" => ->(s, pat, rep, fl = "") { cw.guard_regex { s.to_s.gsub(cw.regex(pat, fl), rep.to_s) } },
              "split" => ->(s, pat, fl = "") { cw.guard_regex { s.to_s.split(cw.regex(pat, fl), -1) } },
              # lines -> [[line-number, line], ...] for every line the pattern hits
              "lines" => lambda { |s, pat, fl = "", max = 200|
                re = cw.regex(pat, fl)
                hits = []
                cw.guard_regex do
                  s.to_s.each_line.with_index(1) do |line, n|
                    hits << [n, line.chomp] if re.match?(line)
                    break if hits.length >= max.to_i
                  end
                end
                hits
              },
              "valid" => lambda { |pat, fl = ""|
                begin
                  cw.regex(pat, fl)
                  true
                rescue HttpError
                  false
                end
              })

            # Ledger — the immutable history. append / read only.
            interp.register_module("Ledger",
              "append" => ->(t) { ledger.append(t) },
              "all" => -> { ledger.rows },
              "size" => -> { ledger.size },
              "at" => ->(seq) { ledger.rows[seq.to_i - 1] },
              "head" => -> { ledger.head },
              "verify" => -> { ledger.verify })

            # Blob — write-once store for uploaded PDFs / source code.
            interp.register_module("Blob",
              "put" => ->(bytes) { blobs.put(bytes) },
              "exists" => ->(sha) { blobs.exist?(sha.to_s) },
              "text" => ->(sha) { blobs.text(sha.to_s) },
              "is_pdf" => ->(sha) { blobs.pdf?(sha.to_s) },
              "size" => ->(sha) { blobs.get(sha.to_s)&.bytesize || 0 })

            # Ref — uploaded material becomes reference knowledge of the
            # OmegaChat 分派, so the chat can answer with it.
            omega = nil
            learned = {}
            interp.register_module("Ref",
              "learn" => lambda { |text, source|
                key = "#{source}:#{Digest::SHA256.hexdigest(text.to_s)}"
                next false if text.to_s.strip.empty? || learned[key]
                learned[key] = true
                (omega ||= Bada::OmegaChat.new).learn(text.to_s[0, 200_000], source: source.to_s)
                true
              },
              "ask" => lambda { |q|
                omega ||= Bada::OmegaChat.new
                r = omega.reply(q.to_s)
                parts = []
                parts << r[:retrieval] if r[:retrieval].is_a?(String) && !r[:retrieval].empty?
                parts << "【理論生成】#{r[:theory][:theory]}"
                parts << format("(H_q=%.4f / Ξ_q=%.4f)", r[:question_entropy], r[:question_invariant])
                parts.join("\n")
              },
              "size" => -> { omega ? omega.knowledge.sentences.length : 0 })

            # Http.serve(port, handler): bind the port and hand every request
            # (a hash) to the Bada function `handler`, which returns a hash
            # {status:, type:, body:} (or location: / blob: / download:).
            interp.register_module("Http",
              "serve" => lambda { |p, handler|
                server = HttpServer.new(config["host"], (p || config["port"]).to_i, blobs: blobs) do |req|
                  interp.invoke(handler, [req])
                end
                config["port"] = server.port
                on_listen&.call(server)
                server.run
                true
              })
          end
        end
      end

      # Run the Bada chat application (bada/app/chat.bada) on a port.
      def run(port: 4567, host: "127.0.0.1", dir: "bada_chat_data", out: $stdout, on_listen: nil,
              zone: "chat.or.jp", knot: "trefoil", peers: {})
        d = dialect(dir: dir, port: port, host: host, on_listen: on_listen, name: "bada-chat@#{dir}",
                    zone: zone, knot: knot, peers: peers)
        Bada::Lang.run_file(File.join(Bada::Lang.library_root, "app", "chat.bada"), out: out, dialect: d)
      end
    end
  end
end
