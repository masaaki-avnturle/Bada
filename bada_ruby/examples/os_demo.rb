# frozen_string_literal: true

# Bada 9W demo — boot the quantum OS simulator, drive the hardware control
# panel, run unified apps, install an extension via the Reviser, and either
# print a report or serve the control-panel desktop.
#
#   ruby -Ilib examples/os_demo.rb         # in-process tour
#   ruby -Ilib examples/os_demo.rb serve   # serve the desktop on :9000
#
$LOAD_PATH.unshift(File.expand_path("../lib", __dir__))
require "bada"

sys = Bada::OS::System.boot

# An extension (plugin) installed through the Reviser: it registers a new
# capability and mounts it as an OS app, and live-revises a device.
weather = Bada::OS::Extension.new("gravity-assist") do |system, reviser|
  reviser.def_method("hover") do |altitude|
    g = system.hardware.gravity
    g.operate(:engage, thrust: 9.80665)   # exactly cancel gravity → hover
    "hovering: net_accel=#{g.net_acceleration.round(3)} target_alt=#{altitude}"
  end
  system.apps.register(
    Bada::OS::App.new("hover", "Gravity-assist hover") { reviser }
       .on_call { |rv, input| rv.call_method("hover", input.to_f) }
  )
end
sys.install(weather)

if ARGV.first == "serve"
  sys.hardware.network.online!
  app = Bada::OS::WebConsole.build(sys)
  puts "#{Bada::OS::System::RELEASE} control panel → http://127.0.0.1:9000"
  Bada::Web::Server.new(app, port: 9000).start
else
  sh = sys.shell
  puts sh.exec("status")
  puts "\n# quantum hardware — entangle two qubits:"
  puts sh.exec("bell")
  puts "\n# anti-gravity drive (UFO_OS: netAccel = g - a):"
  puts sh.exec("gravity 12")
  puts "\n# unified apps (every engine in this repo):"
  puts "  xi      : #{sh.exec('open xi global differential manifold entropy')}"
  puts "  bada    : #{sh.exec("open bada set g = 2.5\\nprint g")}"
  puts "  web     : #{sys.run_app('web', '/').lines.first.strip} (Rails-equivalent blog, as a process)"
  puts "\n# Reviser — transpile Bada to another language:"
  puts sh.exec("transpile python set g = 2.5; g <- \"manifold\"; print g")
  puts "# installed extension:"
  puts "  #{sh.exec('open hover 100')}"
  puts "\n# Akashic disk (Ω::DATABASE):"
  puts sh.exec("disk")
end
