# frozen_string_literal: true

# Bada::OS — the Bada 9W quantum operating-system simulator.
#
# A from-scratch, pure-Ruby OS *simulator* (not a WebOS): a kernel with a
# quantum scheduler, an operable hardware control panel (including a real
# statevector QPU), the Reviser live-revision + transpiler extension engine,
# and every application built elsewhere in this repo unified as OS processes —
# all drivable from a shell, and served through the Bada::Web Rails-equivalent
# layer as a control-panel desktop.
#
#   require "bada"
#   sys = Bada::OS::System.boot
#   puts sys.shell.exec("status")
#   puts sys.shell.exec("bell")                       # quantum hardware
#   puts sys.shell.exec("open xi global manifold")    # a unified app
#   app = Bada::OS::WebConsole.build(sys)             # the control-panel desktop
#   Bada::Web::Server.new(app, port: 9000).start
#
# Module map:
#   Bada::OS::QPU          statevector quantum processor (gates + measurement)
#   Bada::OS::Hardware     devices + the operable ControlPanel  (UFO_OS/os_sys)
#   Bada::OS::Kernel       processes + quantum scheduler + IRQs  (os_sys loopQ)
#   Bada::OS::Reviser      live revision + transpiler + plugins  (reviser2.java)
#   Bada::OS::AppRegistry  all repo engines unified as OS apps
#   Bada::OS::Shell        command interpreter over the System
#   Bada::OS::System       the boot facade (Bada 9W)
#   Bada::OS::WebConsole   the control-panel desktop, served by Bada::Web

require_relative "os/qpu"
require_relative "os/hardware"
require_relative "os/kernel"
require_relative "os/reviser"
require_relative "os/apps"
require_relative "os/system"
require_relative "os/web_console"

module Bada
  module OS
  end
end
