# frozen_string_literal: true
# encoding: UTF-8

# Render the Bada 9W control-panel desktop to a static HTML file bundled in the
# Android APK as an offline dashboard. Used by packaging and by CI.
#
#   ruby -I<gem>/lib packaging/android/gen-asset.rb <output.html>

$LOAD_PATH.unshift(File.expand_path("../../lib", __dir__))
require "bada"

out = ARGV[0] || File.expand_path("app/src/main/assets/desktop.html", __dir__)

sys = Bada::OS::System.boot
sys.hardware.qpu.operate(:set_qubits, n: 2)
sys.hardware.qpu.operate(:h, target: 0)
sys.hardware.qpu.operate(:cnot, control: 0, target: 1)
sys.hardware.gravity.operate(:engage, thrust: 12.0)
3.times { sys.hardware.gravity.operate(:step, dt: 1.0) }
sys.run_app("xi", "global differential manifold")

app  = Bada::OS::WebConsole.build(sys)
html = app.get("/").body

banner = +"<div style=\"background:#15233f;color:#dce6ff;padding:8px 20px;" \
          "border-bottom:1px solid #23314f;font:12px ui-monospace,monospace\">" \
          "\u{1F4F4} Offline dashboard snapshot \u2014 open the menu and choose " \
          "<b>Connect to server</b> to drive a live Bada 9W instance " \
          "(run <code>bada os web</code> on your PC).</div>"
html = html.sub("<body>", "<body>#{banner}")

require "fileutils"
FileUtils.mkdir_p(File.dirname(out))
File.write(out, html)
puts "wrote #{out} (#{html.bytesize} bytes)"
