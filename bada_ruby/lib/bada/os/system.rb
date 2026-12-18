# frozen_string_literal: true

require_relative "hardware"
require_relative "kernel"
require_relative "reviser"
require_relative "apps"

module Bada
  module OS
    # Bada 9W — the quantum operating-system simulator. The System is the
    # facade that boots and wires everything together:
    #
    #   hardware  — the operable control panel (CPU, QMemory, QPU, Akashic disk,
    #               display, gravity drive, network)       [UFO_OS + os_sys.txt]
    #   kernel    — processes + quantum scheduler + IRQs    [os_sys.txt loopQ]
    #   reviser   — live-revision + transpiler + plugins    [reviser2.java + lang_structure.om]
    #   apps      — every engine in this repo, unified       [combine all apps]
    #
    #   sys = Bada::OS::System.boot
    #   sys.shell.exec("op qpu h target=0")
    #   sys.shell.exec("open xi global differential manifold")
    #
    # "Bada 9W": nine unified subsystems on the W(ave)-function machine — a
    # quantum OS simulator, not a WebOS.
    class System
      RELEASE = "Bada 9W"

      attr_reader :hardware, :kernel, :reviser, :apps, :boot_time

      def self.boot(**opts)
        new(**opts).boot
      end

      def initialize(quantum: 4, disk_db: nil)
        @hardware = Hardware::ControlPanel.new(disk_db: disk_db || Bada::TupleSpace.new)
        @kernel   = Kernel.new(hardware: @hardware, quantum: quantum)
        @reviser  = Reviser.new(self)
        @apps     = AppRegistry.new
        @shell    = nil
      end

      def boot
        @kernel.boot
        @boot_time = Time.now
        @hardware.display.print("#{RELEASE} — quantum OS simulator online.")
        @hardware.display.print("apps: #{@apps.names.join(' ')}")
        self
      end

      def shell
        @shell ||= Shell.new(self)
      end

      # Launch an app as a kernel process. Returns the Process.
      def launch(app_name, priority: 1)
        app = @apps[app_name] or raise ArgumentError, "no app #{app_name.inspect}"
        app.launch
        @kernel.spawn(app.name, AppProcess.new(app), priority: priority)
      end

      # Run one request through an app synchronously (open+call), the quick path.
      def run_app(app_name, input = "")
        app = @apps[app_name] or raise ArgumentError, "no app #{app_name.inspect}"
        out = app.call(input)
        @hardware.disk.write("run:#{app_name}:#{Time.now.to_f}", "#{input} -> #{out[0, 80]}")
        out
      end

      # Install an extension/plugin through the Reviser.
      def install(extension) = @reviser.install(extension)

      def status
        {
          release: RELEASE,
          uptime_ticks: @kernel.ticks,
          processes: @kernel.processes.size,
          apps: @apps.names,
          extensions: @reviser.installed,
          telemetry: @hardware.telemetry
        }
      end
    end

    # Adapts an App to the kernel's process model: a delivered message is run
    # through the app and the output placed on the process outbox.
    class AppProcess
      def initialize(app) = (@app = app)

      def step(process, _kernel)
        while (msg = process.inbox.shift)
          process.outbox << @app.call(msg)
        end
      end

      def call(input) = @app.call(input)
    end

    # The interactive shell — a command interpreter over the System. Every
    # command returns a string, so it drives the CLI, the web console and tests
    # all the same way.
    class Shell
      def initialize(system)
        @sys = system
      end

      def prompt = "bada9w$ "

      # Execute one shell command line; returns its textual output.
      def exec(line)
        line = line.to_s.strip
        return "" if line.empty?

        cmd, rest = line.split(/\s+/, 2)
        rest = rest.to_s
        case cmd
        when "help"           then help
        when "status"         then pretty(@sys.status.reject { |k, _| k == :telemetry })
        when "apps"           then @sys.apps.all.map { |a| format("  %-9s %s", a.name, a.title) }.join("\n")
        when "open", "run"    then open(rest)
        when "launch"         then launch(rest)
        when "ps"             then ps
        when "kill"           then kill(rest)
        when "tick"           then tick(rest)
        when "panel", "telemetry" then telemetry
        when "power"          then power(rest)
        when "op", "operate"  then operate(rest)
        when "bell"           then bell
        when "gravity"        then gravity(rest)
        when "disk", "ls"     then disk
        when "transpile"      then transpile(rest)
        when "revise"         then revise(rest)
        when "extensions"     then @sys.reviser.installed.join(", ")
        when "log"            then @sys.kernel.log.last(20).join("\n")
        when "display"        then @sys.hardware.display.screen
        when "echo"           then rest
        else "unknown command: #{cmd} (try 'help')"
        end
      rescue StandardError => e
        "error: #{e.class}: #{e.message}"
      end

      private

      def help
        <<~TXT.strip
          Bada 9W shell — commands:
            help | status | apps | ps | log | display
            open <app> <input...>     run an app once, print output
            launch <app>              spawn an app as a kernel process
            kill <pid>                terminate a process
            tick [n]                  run the quantum scheduler n ticks
            panel                     hardware telemetry (control panel)
            power <device> on|off     power a device
            op <device> <action> k=v  operate a device (e.g. op qpu h target=0)
            bell                      build & sample a QPU Bell pair
            gravity <thrust>          engage the anti-gravity drive & step
            disk | ls                 list the Akashic (Ω::DATABASE) disk
            transpile <lang> <bada>   reviser: Bada -> ruby|python|javascript
            revise <device> <note>    demo live-revision of a device
            extensions                installed plugins
        TXT
      end

      def open(rest)
        app, input = rest.split(/\s+/, 2)
        return "usage: open <app> <input...>" unless app

        # Let one-line shell input carry multi-line app source via \n escapes.
        @sys.run_app(app, input.to_s.gsub('\n', "\n"))
      end

      def launch(rest)
        return "usage: launch <app>" if rest.empty?

        proc = @sys.launch(rest.strip)
        "spawned ##{proc.pid} #{proc.name} (state=#{proc.state})"
      end

      def ps
        rows = @sys.kernel.ps
        return "(no processes)" if rows.empty?

        rows.map { |p| format("  #%-3d %-9s %-10s cyc=%d in=%d out=%d",
                              p[:pid], p[:name], p[:state], p[:cycles], p[:inbox], p[:outbox]) }.join("\n")
      end

      def kill(rest)
        pid = rest.to_i
        @sys.kernel.kill(pid) ? "killed ##{pid}" : "no such process ##{pid}"
      end

      def tick(rest)
        n = rest.strip.empty? ? 1 : rest.to_i
        @sys.kernel.run(n)
        "ran #{n} tick(s); uptime=#{@sys.kernel.ticks}"
      end

      def telemetry
        @sys.hardware.telemetry.map do |dev, t|
          "  #{dev}: " + t.map { |k, v| "#{k}=#{v}" }.join(" ")
        end.join("\n")
      end

      def power(rest)
        dev, state = rest.split(/\s+/, 2)
        on = %w[on true 1 yes].include?(state.to_s.downcase)
        @sys.hardware.power(dev, on) ? "#{dev} power=#{on}" : "no device #{dev}"
      end

      # op <device> <action> key=val key=val ...
      def operate(rest)
        parts = rest.split(/\s+/)
        dev = parts.shift
        action = parts.shift
        return "usage: op <device> <action> [k=v...]" unless dev && action

        args = {}
        parts.each do |kv|
          k, v = kv.split("=", 2)
          args[k.to_sym] = coerce(v)
        end
        result = @sys.hardware.operate(dev, action, **args)
        "#{dev}.#{action} => #{result}"
      end

      def bell
        q = @sys.hardware.qpu
        q.operate(:reset)
        q.operate(:set_qubits, n: 2)
        q.operate(:h, target: 0)
        q.operate(:cnot, control: 0, target: 1)
        hist = q.operate(:sample, trials: 1000)
        "Bell pair sampled 1000x: #{hist.sort.to_h}"
      end

      def gravity(rest)
        thrust = rest.strip.empty? ? 12.0 : rest.to_f
        g = @sys.hardware.gravity
        g.operate(:engage, thrust: thrust)
        3.times { g.operate(:step, dt: 1.0) }
        t = g.telemetry
        "anti_g=#{t[:anti_g]} net_accel=#{t[:net_accel]} altitude=#{t[:altitude]} airborne=#{t[:airborne]}"
      end

      def disk
        entries = @sys.hardware.disk.entries
        return "(empty disk)" if entries.empty?

        entries.last(20).map { |e| format("  %-28s Ξ=%.4f", e[:path], e[:xi]) }.join("\n")
      end

      def transpile(rest)
        lang, src = rest.split(/\s+/, 2)
        return "usage: transpile <ruby|python|javascript> <bada source>" unless lang && src

        @sys.reviser.revise_to(lang, src.gsub(";", "\n"))
      end

      # Demonstrate live revision: revise a device's telemetry in place.
      def revise(rest)
        dev_name = rest.split(/\s+/).first || "display"
        dev = @sys.hardware[dev_name] or return "no device #{dev_name}"

        @sys.reviser.revise(dev, :telemetry, note: "shell demo") do
          { powered: true, revised: true, by: "reviser" }
        end
        "revised #{dev_name}.telemetry live -> #{dev.telemetry}"
      end

      def pretty(hash)
        hash.map { |k, v| "  #{k}: #{v.is_a?(Array) ? v.join(' ') : v}" }.join("\n")
      end

      def coerce(v)
        case v
        when /\A-?\d+\z/      then v.to_i
        when /\A-?\d+\.\d+\z/ then v.to_f
        else v
        end
      end
    end
  end
end
