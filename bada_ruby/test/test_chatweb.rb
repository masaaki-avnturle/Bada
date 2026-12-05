# encoding: UTF-8
# frozen_string_literal: true

require "minitest/autorun"
require "stringio"
require "net/http"
require "tmpdir"
require "json"
require_relative "../lib/bada"

# The chat system migrated to Bada: tuple immutability, the append-only ledger,
# and the HTTP application (bada/app/chat.bada) end to end.
class TestTuple < Minitest::Test
  def run_bada(src)
    Bada::Lang.run(src, out: StringIO.new).output
  end

  def test_tuple_reads_like_a_list
    assert_equal ["post", "2", "(post, hi)"],
                 run_bada(%(let t <- tuple("post", "hi")\nprint t[0]\nprint str(len(t))\nprint str(t)))
  end

  def test_tuple_cannot_be_rewritten
    e = assert_raises(Bada::Lang::ImmutableError) { run_bada(%(let t <- tuple(1, 2)\nset_at(t, 0, 9))) }
    assert_match(/書き換え不可/, e.message)
    assert_raises(Bada::Lang::ImmutableError) { run_bada(%(let t <- tuple(1, 2)\npush(t, 3))) }
  end

  def test_tuple_is_deeply_frozen
    t = Bada::Lang::Tuple.of(["a", ["b"], { "k" => "v" }])
    assert t.frozen? && t[0].frozen? && t[1].frozen? && t[2].frozen?
    assert_kind_of Bada::Lang::Tuple, t[1]
  end

  def test_line_continuation_after_operator
    assert_equal ["6"], run_bada("let x <- 1 +\n  2 +\n  3\nprint str(x)")
  end
end

class TestLedger < Minitest::Test
  def test_append_only_and_hash_chain_survives_reload
    Dir.mktmpdir do |dir|
      path = File.join(dir, "ledger.jsonl")
      l = Bada::Lang::ChatWeb::Ledger.new(path)
      assert_equal 1, l.append(Bada::Lang::Tuple.of(["post", "a", "一"]))
      assert_equal 2, l.append(Bada::Lang::Tuple.of(["post", "b", "二"]))
      refute l.respond_to?(:delete)
      refute l.respond_to?(:update)
      again = Bada::Lang::ChatWeb::Ledger.new(path)
      assert_equal 2, again.size
      assert again.verify
      assert_equal "二", again.rows[1][2][2]
    end
  end

  def test_tampered_history_is_detected
    Dir.mktmpdir do |dir|
      path = File.join(dir, "ledger.jsonl")
      l = Bada::Lang::ChatWeb::Ledger.new(path)
      l.append(Bada::Lang::Tuple.of(["post", "a", "original"]))
      l.append(Bada::Lang::Tuple.of(["post", "a", "second"]))
      File.write(path, File.read(path).sub("original", "rewritten"))
      assert_raises(RuntimeError) { Bada::Lang::ChatWeb::Ledger.new(path) }
    end
  end

  def test_only_tuples_are_accepted
    l = Bada::Lang::ChatWeb::Ledger.new(nil)
    assert_raises(RuntimeError) { l.append(["post", "a", "b"]) }
  end
end

class TestChatApp < Minitest::Test
  def setup
    @dir = Dir.mktmpdir("bada-chat")
    boot
  end

  def teardown
    @server&.stop
    @thread&.join(2)
    FileUtils.remove_entry(@dir)
  end

  def boot
    ready = Queue.new
    @thread = Thread.new do
      Bada::Lang::ChatWeb.run(port: 0, dir: @dir, out: StringIO.new, on_listen: ->(s) { ready << s })
    rescue StandardError => e
      ready << e
    end
    @server = ready.pop
    raise @server if @server.is_a?(Exception)
  end

  def http = Net::HTTP.new("127.0.0.1", @server.port)
  def get(path) = http.get(path)
  def post(path, form) = http.post(path, URI.encode_www_form(form), "Content-Type" => "application/x-www-form-urlencoded")
  def body(path) = get(path).body.force_encoding("UTF-8")

  def upload(name, bytes, type = "application/octet-stream")
    b = "----badatest"
    data = +"--#{b}\r\nContent-Disposition: form-data; name=\"author\"\r\n\r\nテスト\r\n".b
    data << "--#{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"#{name}\"\r\nContent-Type: #{type}\r\n\r\n".b
    data << bytes.b << "\r\n--#{b}--\r\n".b
    http.post("/upload", data, "Content-Type" => "multipart/form-data; boundary=#{b}")
  end

  def ledger_kinds
    File.readlines(File.join(@dir, "ledger.jsonl")).map { |l| JSON.parse(l)["t"][0] }
  end

  def test_post_and_push_are_both_kept
    r = post("/post", author: "正明", body: "ブラウザから post")
    assert_equal "303", r.code
    r = http.post("/push?author=cli", "curl から push", "Content-Type" => "text/plain")
    assert_equal "201", r.code
    assert_match(/pushed #2/, r.body)
    page = body("/")
    assert_includes page, "ブラウザから post"
    assert_includes page, "curl から push"
    assert_equal %w[post push], ledger_kinds
  end

  def test_regex_rewrite_keeps_the_original
    post("/post", author: "a", body: "foo bar foo")
    r = post("/comment/1/revise", pattern: "fo(o)", repl: 'BA\1', g: "g", author: "b")
    assert_equal "303", r.code
    assert_includes body("/"), "BAo bar BAo"
    versions = body("/comment/1")
    assert_includes versions, "foo bar foo"      # the original is still there
    assert_includes versions, "BAo bar BAo"
    assert_includes body("/history"), "foo bar foo"
    assert_equal %w[post revise], ledger_kinds
    # first-match-only without the g flag
    post("/comment/1/revise", pattern: "BAo", repl: "X")
    assert_includes body("/"), "X bar BAo"
  end

  def test_rewrite_without_match_or_with_bad_regex_changes_nothing
    post("/post", body: "hello")
    assert_equal "400", post("/comment/1/revise", pattern: "zzz", repl: "x").code
    assert_equal "400", post("/comment/1/revise", pattern: "(", repl: "x").code
    assert_equal "404", post("/comment/99/revise", pattern: "h", repl: "x").code
    assert_equal %w[post], ledger_kinds
  end

  def test_delete_hides_but_history_keeps_and_restore_brings_back
    post("/post", body: "消されるコメント")
    req = Net::HTTP::Delete.new("/comment/1")
    assert_equal "303", http.request(req).code
    refute_includes body("/"), "消されるコメント"
    assert_includes body("/history"), "消されるコメント"
    assert_includes body("/comment/1"), "消されるコメント"
    post("/comment/1/restore", {})
    assert_includes body("/"), "消されるコメント"
    assert_equal %w[post delete restore], ledger_kinds
  end

  def test_browser_form_delete_via_method_override
    post("/post", body: "form delete")
    assert_equal "303", post("/comment/1", _method: "DELETE").code
    refute_includes body("/"), "form delete"
  end

  def test_upload_source_code_is_saved_viewable_searchable_and_revisable
    src = "def hello\n  puts \"<b>hi</b>\"\nend\n"
    r = upload("hello.rb", src)
    assert_equal "303", r.code
    assert_equal "/file/1", r["location"]
    page = body("/file/1")
    assert_includes page, "Ruby"
    assert_includes page, "&lt;b&gt;hi&lt;/b&gt;"       # shown escaped, never as markup
    assert_equal src, get("/raw/1").body
    assert_includes body("/search?q=pu.s"), "hello.rb"
    # rewriting source makes a NEW version; the old blob is untouched
    r = post("/file/1/revise", pattern: "hello", repl: "greet", g: "g")
    assert_equal "/file/2", r["location"]
    assert_equal src, get("/raw/1").body
    assert_equal src.sub("hello", "greet"), get("/raw/2").body
    assert_equal 2, Dir.children(File.join(@dir, "blobs")).length
  end

  def test_upload_pdf_is_stored_and_served_as_pdf
    pdf = File.binread(File.expand_path("../../Bada#.pdf", __dir__))
    upload("Bada#.pdf", pdf, "application/pdf")
    r = get("/raw/1")
    assert_equal "application/pdf", r["content-type"]
    assert_equal pdf, r.body
    assert_includes body("/file/1"), "PDF"
    assert_equal "400", post("/file/1/revise", pattern: "a", repl: "b").code
  end

  def test_comment_reference_links_to_saved_material
    upload("a.py", "print(1)\n")
    post("/post", body: "#1 を参考にしてください")
    assert_includes body("/"), "<a href='/ref/1'>#1</a>"
    assert_equal "/file/1", get("/ref/1")["location"]
  end

  def test_html_is_escaped_and_cross_origin_writes_are_refused
    post("/post", author: "<i>x</i>", body: "<script>alert(1)</script>")
    page = body("/")
    refute_includes page, "<script>"
    assert_includes page, "&lt;script&gt;"
    r = http.post("/post", "body=x", "Content-Type" => "application/x-www-form-urlencoded", "Origin" => "http://evil.example")
    assert_equal "403", r.code
    assert_match(/default-src 'none'/, get("/")["content-security-policy"])
  end

  def test_history_survives_restart
    post("/post", body: "再起動しても残る")
    post("/comment/1/revise", pattern: "残る", repl: "残ります")
    @server.stop
    @thread.join(2)
    boot
    assert_includes body("/"), "再起動しても残ります"
    assert_includes body("/history"), "ハッシュ連鎖は正常"
  end
end
