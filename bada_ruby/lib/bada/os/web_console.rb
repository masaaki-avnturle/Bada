# frozen_string_literal: true

require "cgi"
require_relative "../web"
require_relative "window_manager"

module Bada
  module OS
    # The control-panel desktop — the Bada 9W front-end, served through the
    # Bada::Web (Rails-equivalent) layer, yet it is an *OS control surface*, not
    # a web site: operable hardware, a live process monitor, the unified app
    # launcher, the Reviser console, and the Akashic disk, on one page.
    #
    #   app = Bada::OS::WebConsole.build(system)
    #   Bada::Web::Server.new(app, port: 9000).start
    module WebConsole
      module_function

      def build(system)
        ConsoleController.system = system
        Bada::Web::Application.new do
          routes do
            root "console#index"
            post "/op/:device/:action", to: "console#operate"
            post "/power/:device",      to: "console#power"
            post "/app/:name",          to: "console#run_app"
            post "/tick",               to: "console#tick"
            post "/transpile",          to: "console#transpile"
            post "/shell",              to: "console#shell"
          end
          controller "console", ConsoleController
        end
      end

      # The single controller driving the whole desktop. It renders complete
      # HTML documents (no template files needed) so the console is portable.
      class ConsoleController < Bada::Web::Controller
        @system = nil
        class << self
          attr_accessor :system
        end

        def sys = self.class.system

        def index
          render(html: desktop)
        end

        def operate
          device = params["device"]
          action = params["action"]
          args   = numeric_args
          result = sys.hardware.operate(device, action, **args)
          render(html: desktop(notice: "#{device}.#{action} → #{trunc(result)}"))
        rescue StandardError => e
          render(html: desktop(notice: "error: #{e.message}"), status: 200)
        end

        def power
          on = params["on"].to_s == "1"
          sys.hardware.power(params["device"], on)
          render(html: desktop(notice: "#{params['device']} power=#{on}"))
        end

        def run_app
          name  = params["name"]
          input = params["input"].to_s
          out   = sys.run_app(name, input)
          render(html: desktop(output_title: "#{name} output", output: out))
        rescue StandardError => e
          render(html: desktop(notice: "app error: #{e.message}"))
        end

        def tick
          n = (params["n"] || 1).to_i
          sys.kernel.run(n)
          render(html: desktop(notice: "ran #{n} scheduler tick(s)"))
        end

        def transpile
          lang = params["lang"] || "ruby"
          src  = params["source"].to_s
          out  = sys.reviser.revise_to(lang, src)
          render(html: desktop(output_title: "Reviser → #{lang}", output: out))
        rescue StandardError => e
          render(html: desktop(notice: "reviser error: #{e.message}"))
        end

        def shell
          line = params["line"].to_s
          out  = sys.shell.exec(line)
          render(html: desktop(output_title: "bada9w$ #{line}", output: out))
        end

        private

        def numeric_args
          allow = %w[target control thrust n ghz cores trials dt port]
          params.each_with_object({}) do |(k, v), h|
            next unless allow.include?(k)

            h[k.to_sym] = v =~ /\A-?\d+\z/ ? v.to_i : (v =~ /\A-?\d+\.\d+\z/ ? v.to_f : v)
          end
        end

        def trunc(v) = v.to_s[0, 60]
        def e(t) = CGI.escapeHTML(t.to_s)

        # --- the HTML document -----------------------------------------------

        def desktop(notice: nil, output: nil, output_title: nil)
          s = sys
          <<~HTML
            <!DOCTYPE html><html><head><meta charset="utf-8">
            <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
            <title>#{System::RELEASE} — w9wm Desktop</title>#{style}#{WindowManager.css}</head>
            <body>
            <header>
              <h1>🛰 #{System::RELEASE}<small>quantum OS simulator · not a WebOS</small></h1>
              <div class="stat">uptime <b>#{s.kernel.ticks}</b> ticks ·
                procs <b>#{s.kernel.processes.size}</b> ·
                apps <b>#{s.apps.names.size}</b> ·
                ext <b>#{s.reviser.installed.size}</b></div>
            </header>
            #{notice ? "<div class='notice'>#{e(notice)}</div>" : ''}
            #{output ? "<section class='output'><h2>#{e(output_title)}</h2><pre>#{e(output)}</pre></section>" : ''}
            <div class="grid">
              #{panel_section(s)}
              #{apps_section(s)}
              #{procs_section(s)}
              #{reviser_section}
              #{disk_section(s)}
              #{log_section(s)}
            </div>
            <footer>Bada 9W · hardware control panel + Reviser extension engine ·
              served through Bada::Web (Rails-equivalent) · Ω::DATABASE disk</footer>
            #{WindowManager.js}
            </body></html>
          HTML
        end

        def panel_section(s)
          cards = s.hardware.devices.map { |name, dev| device_card(name, dev) }.join
          "<section class='card wide'><h2>⚙ Hardware Control Panel</h2>" \
            "<div class='devgrid'>#{cards}</div></section>"
        end

        def device_card(name, dev)
          tele = dev.telemetry.map { |k, v| "<span>#{e(k)}=<b>#{e(v)}</b></span>" }.join
          "<div class='dev #{dev.powered? ? 'on' : 'off'}'>" \
            "<h3>#{e(name)} #{power_form(name, dev)}</h3>" \
            "<div class='tele'>#{tele}</div>" \
            "#{device_controls(name)}</div>"
        end

        def power_form(name, dev)
          to = dev.powered? ? 0 : 1
          "<form method='post' action='/power/#{name}' class='inline'>" \
            "<input type='hidden' name='on' value='#{to}'>" \
            "<button class='pw'>#{dev.powered? ? 'ON' : 'OFF'}</button></form>"
        end

        def device_controls(name)
          case name
          when "qpu"
            btn("op/qpu/reset", "reset") + btn("op/qpu/h", "H q0", target: 0) +
              btn("op/qpu/x", "X q0", target: 0) +
              btn("op/qpu/cnot", "CNOT 0→1", control: 0, target: 1) +
              btn("op/qpu/measure", "measure") +
              btn("op/qpu/sample", "sample×1000", trials: 1000) +
              field_btn("op/qpu/set_qubits", "set qubits", "n", 2)
          when "gravity_drive"
            field_btn("op/gravity_drive/engage", "engage", "thrust", 12) +
              btn("op/gravity_drive/step", "step") +
              btn("op/gravity_drive/cut", "cut")
          when "cpu"
            field_btn("op/cpu/set_clock", "clock GHz", "ghz", 4)
          when "disk"
            btn("op/disk/format", "format")
          when "display"
            btn("op/display/clear", "clear")
          else
            ""
          end
        end

        def apps_section(s)
          rows = s.apps.all.map do |a|
            "<form method='post' action='/app/#{a.name}' class='approw'>" \
              "<b>#{e(a.name)}</b> <small>#{e(a.title)}</small>" \
              "<input name='input' placeholder='input…'>" \
              "<button>run</button></form>"
          end.join
          "<section class='card'><h2>📦 Applications <small>(all Code apps unified)</small></h2>#{rows}</section>"
        end

        def procs_section(s)
          rows = s.kernel.ps.map do |p|
            "<tr><td>##{p[:pid]}</td><td>#{e(p[:name])}</td><td>#{e(p[:state])}</td>" \
              "<td>#{p[:cycles]}</td></tr>"
          end.join
          rows = "<tr><td colspan=4><i>no processes</i></td></tr>" if rows.empty?
          "<section class='card'><h2>🧮 Process Monitor</h2>" \
            "<table><tr><th>pid</th><th>app</th><th>state</th><th>cyc</th></tr>#{rows}</table>" \
            "<form method='post' action='/tick' class='inline'><input name='n' value='1' size='3'>" \
            "<button>tick scheduler</button></form></section>"
        end

        def reviser_section
          <<~HTML
            <section class='card'><h2>🔧 Reviser <small>Bada → Ruby / Python / JS</small></h2>
            <form method='post' action='/transpile'>
              <textarea name='source' rows='4' placeholder='set g = 2.5&#10;g <- &quot;manifold&quot;&#10;print g'></textarea>
              <select name='lang'><option>ruby</option><option>python</option><option>javascript</option></select>
              <button>transpile</button>
            </form></section>
          HTML
        end

        def disk_section(s)
          rows = s.hardware.disk.entries.last(12).map do |en|
            "<tr><td>#{e(en[:path])}</td><td>Ξ=#{format('%.4f', en[:xi])}</td></tr>"
          end.join
          rows = "<tr><td colspan=2><i>empty</i></td></tr>" if rows.empty?
          "<section class='card'><h2>💾 Akashic Disk <small>Ω::DATABASE</small></h2><table>#{rows}</table></section>"
        end

        def log_section(s)
          log = s.kernel.log.last(12).map { |l| e(l) }.join("\n")
          "<section class='card'><h2>📜 Kernel Log</h2><pre>#{log}</pre>" \
            "<form method='post' action='/shell' class='inline'>" \
            "<input name='line' placeholder='shell command… (help)' size='28'>" \
            "<button>exec</button></form></section>"
        end

        def btn(path, label, **hidden)
          h = hidden.map { |k, v| "<input type='hidden' name='#{k}' value='#{v}'>" }.join
          "<form method='post' action='/#{path}' class='inline'>#{h}<button>#{e(label)}</button></form>"
        end

        def field_btn(path, label, field, default)
          "<form method='post' action='/#{path}' class='inline'>" \
            "<input name='#{field}' value='#{default}' size='4'>" \
            "<button>#{e(label)}</button></form>"
        end

        def style
          <<~CSS
            <style>
              :root{--bg:#070b16;--card:#0f1627;--line:#23314f;--ink:#dce6ff;--dim:#7d8db5;--acc:#4a80d0;--gold:#c8a44a;--q:#40b8c0}
              *{box-sizing:border-box}
              body{margin:0;background:var(--bg);color:var(--ink);font:13px/1.5 ui-monospace,Menlo,Consolas,monospace}
              header{padding:14px 20px;background:linear-gradient(90deg,#0a1024,#111b36);border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
              h1{margin:0;font-size:19px;color:#fff}h1 small{color:var(--q);font-size:12px;margin-left:10px;font-weight:400}
              .stat{color:var(--dim)}.stat b{color:var(--gold)}
              .notice{margin:10px 20px;padding:8px 12px;background:#15233f;border-left:3px solid var(--acc);border-radius:4px}
              .output{margin:10px 20px;background:#0a1120;border:1px solid var(--line);border-radius:8px;padding:10px 14px}
              .output pre{white-space:pre-wrap;color:#bfe3ff;max-height:240px;overflow:auto}
              .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px;padding:16px 20px}
              .card{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:14px}
              .card.wide{grid-column:1/-1}
              h2{margin:0 0 10px;font-size:14px;color:#fff;border-bottom:1px solid var(--line);padding-bottom:6px}
              h2 small,small{color:var(--dim);font-weight:400}
              h3{margin:0 0 6px;font-size:13px;color:var(--q);text-transform:uppercase;display:flex;justify-content:space-between;align-items:center}
              .devgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}
              .dev{background:#0a1120;border:1px solid var(--line);border-radius:8px;padding:10px}
              .dev.off{opacity:.5}
              .tele{display:flex;flex-wrap:wrap;gap:4px 10px;margin-bottom:8px;color:var(--dim);font-size:12px}
              .tele b{color:var(--ink)}
              form.inline{display:inline-block;margin:2px 3px 0 0}
              button{background:#16233f;color:var(--ink);border:1px solid var(--acc);border-radius:5px;padding:4px 8px;cursor:pointer;font:inherit}
              button:hover{background:var(--acc);color:#fff}
              button.pw{padding:1px 8px;border-color:var(--gold);color:var(--gold)}
              input,select,textarea{background:#060a14;color:var(--ink);border:1px solid var(--line);border-radius:5px;padding:4px 6px;font:inherit}
              textarea{width:100%;margin-bottom:6px}
              .approw{display:flex;align-items:center;gap:8px;margin:5px 0;flex-wrap:wrap}
              .approw input{flex:1;min-width:120px}
              table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:3px 6px;border-bottom:1px solid #16213a}th{color:var(--dim)}
              pre{background:#060a14;border:1px solid var(--line);border-radius:6px;padding:8px;white-space:pre-wrap;max-height:200px;overflow:auto;margin:0 0 8px}
              footer{padding:14px 20px;color:var(--dim);border-top:1px solid var(--line);text-align:center}
            </style>
          CSS
        end
      end
    end
  end
end
