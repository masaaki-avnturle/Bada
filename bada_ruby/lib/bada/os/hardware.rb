# frozen_string_literal: true

require_relative "qpu"
require_relative "../tuplespace"

module Bada
  module OS
    # Simulated hardware devices and the operable Control Panel.
    #
    # Every device is a Device (power, telemetry, operable actions). The
    # ControlPanel aggregates them and is what the web/CLI front-ends drive —
    # the "hardware control panel" made operable. Devices are grounded in the
    # repo: QPU (os_sys.txt qubit registers/gates), QMemory, the Akashic Disk
    # (Ω::DATABASE / TupleSpace), Display, GravityDrive sensors (UFO_OS.om's
    # anti-gravity netAccel = g − a), and the Network card (the Bada::Web stack).
    module Hardware
      # Base class: a powered device with telemetry and named operable actions.
      class Device
        attr_reader :name, :powered

        def initialize(name)
          @name    = name
          @powered = true
          @actions = {}
          register_actions
        end

        def power(on)
          @powered = !!on
          self
        end

        def powered? = @powered

        # Operate the device: dispatch a named action (the control-panel knob).
        def operate(action, **args)
          raise PowerError, "#{@name} is powered off" unless @powered

          act = @actions[action.to_sym] or
            raise UnknownAction, "#{@name} has no action #{action.inspect}"
          act.call(**args)
        end

        def actions = @actions.keys

        # Telemetry shown on the control panel (override in subclasses).
        def telemetry = { powered: @powered }

        class PowerError < StandardError; end
        class UnknownAction < StandardError; end

        protected

        # Subclasses declare operable actions here via `action(:name) { ... }`.
        def register_actions; end

        def action(name, &block)
          @actions[name.to_sym] = block
        end
      end

      # The CPU — cores and an operable clock.
      class CPU < Device
        attr_accessor :cores, :clock_ghz, :cycles

        def initialize
          @cores     = 4
          @clock_ghz = 3.2
          @cycles    = 0
          super("cpu")
        end

        def tick(n = 1) = (@cycles += n * @cores)

        def telemetry
          { powered: @powered, cores: @cores, clock_ghz: @clock_ghz, cycles: @cycles }
        end

        protected

        def register_actions
          action(:set_clock) { |ghz:| @clock_ghz = ghz.to_f.clamp(0.1, 12.0) }
          action(:set_cores) { |cores:| @cores = cores.to_i.clamp(1, 1024) }
        end
      end

      # Quantum/classical memory — allocate and free pages.
      class Memory < Device
        attr_reader :capacity, :used

        def initialize(capacity: 65_536)
          @capacity = capacity
          @used     = 0
          @blocks   = {}
          super("memory")
        end

        def allocate(pid, size)
          raise OutOfMemory, "out of memory" if @used + size > @capacity

          @blocks[pid] = (@blocks[pid] || 0) + size
          @used += size
        end

        def free(pid)
          @used -= @blocks.delete(pid).to_i
          @used = 0 if @used.negative?
        end

        def telemetry
          { powered: @powered, capacity: @capacity, used: @used,
            free: @capacity - @used, procs: @blocks.size }
        end

        class OutOfMemory < StandardError; end

        protected

        def register_actions
          action(:compact) { @used = @blocks.values.sum }
        end
      end

      # The Akashic Disk — persistent storage backed by the Ω::DATABASE
      # TupleSpace. Files are manifold points; `ls` shows their Ξ invariants.
      class Disk < Device
        attr_reader :db

        def initialize(db: Bada::TupleSpace.new)
          @db = db
          super("disk")
        end

        def write(path, data) = @db.push(data.to_s, key: path)
        def read(path)        = @db.store.reverse.find { |t| t.key == path }&.text
        def entries           = @db.store.map { |t| { path: t.key, xi: t.stats[:invariant] } }

        def telemetry
          { powered: @powered, files: @db.size, kind: "Ω::DATABASE (Akashic)" }
        end

        protected

        def register_actions
          action(:format) { @db.store.clear }
        end
      end

      # The text framebuffer — the display the OS writes to.
      class Display < Device
        attr_reader :buffer

        def initialize(cols: 80, rows: 24)
          @cols = cols
          @rows = rows
          @buffer = []
          super("display")
        end

        def print(line)
          @buffer << line.to_s
          @buffer.shift while @buffer.size > @rows
          line
        end

        def clear = @buffer.clear
        def screen = @buffer.join("\n")

        def telemetry
          { powered: @powered, cols: @cols, rows: @rows, lines: @buffer.size }
        end

        protected

        def register_actions
          action(:clear) { clear }
        end
      end

      # Gravity-drive sensor array — the UFO_OS anti-gravity hardware.
      # netAccel = g − a, where a is the operable anti-gravity acceleration.
      class GravityDrive < Device
        G = 9.80665 # earth gravity

        attr_reader :anti_g, :altitude, :velocity

        def initialize
          @anti_g   = 0.0
          @altitude = 0.0
          @velocity = 0.0
          super("gravity_drive")
        end

        def net_acceleration = G - @anti_g

        # Advance the flight model by dt seconds.
        def step(dt = 1.0)
          @velocity += -net_acceleration * dt   # up is positive; lift when a>g
          @altitude += @velocity * dt
          if @altitude.negative?                # grounded: can't go below zero
            @altitude = 0.0
            @velocity = 0.0 if @velocity.negative?
          end
          telemetry
        end

        def telemetry
          { powered: @powered, anti_g: @anti_g.round(3),
            net_accel: net_acceleration.round(3),
            altitude: @altitude.round(3), velocity: @velocity.round(3),
            airborne: @altitude > 0 }
        end

        protected

        def register_actions
          action(:engage) { |thrust:| @anti_g = thrust.to_f.clamp(0.0, 30.0) }
          action(:cut)    { @anti_g = 0.0 }
          action(:step)   { |dt: 1.0| step(dt.to_f) }
        end
      end

      # Network card — the Bada::Web HTTP stack as a device (host/port/online).
      class Network < Device
        attr_accessor :host, :port, :requests

        def initialize
          @host = "127.0.0.1"
          @port = 3000
          @online = false
          @requests = 0
          super("network")
        end

        def online?  = @online
        def online!  = (@online = true)
        def offline! = (@online = false)

        def telemetry
          { powered: @powered, host: @host, port: @port,
            online: @online, requests: @requests }
        end

        protected

        def register_actions
          action(:set_port) { |port:| @port = port.to_i }
        end
      end

      # The Control Panel — the operable aggregate of all devices. The web and
      # shell front-ends talk to this single object.
      class ControlPanel
        attr_reader :devices

        def initialize(disk_db: Bada::TupleSpace.new)
          @devices = {
            "cpu"           => CPU.new,
            "memory"        => Memory.new,
            "qpu"           => QpuDevice.new,
            "disk"          => Disk.new(db: disk_db),
            "display"       => Display.new,
            "gravity_drive" => GravityDrive.new,
            "network"       => Network.new
          }
        end

        def [](name) = @devices[name.to_s]

        def cpu     = @devices["cpu"]
        def memory  = @devices["memory"]
        def qpu     = @devices["qpu"]
        def disk    = @devices["disk"]
        def display = @devices["display"]
        def gravity = @devices["gravity_drive"]
        def network = @devices["network"]

        # Operate any device by name: panel.operate("qpu", :h, target: 0).
        def operate(device, action, **args)
          dev = self[device] or raise ArgumentError, "no device #{device.inspect}"
          dev.operate(action, **args)
        end

        def power(device, on) = self[device]&.power(on)

        # Full telemetry snapshot for the dashboard.
        def telemetry
          @devices.transform_values(&:telemetry)
        end
      end

      # The QPU wrapped as an operable Device (gates/measure as panel actions).
      class QpuDevice < Device
        attr_reader :qpu

        def initialize(qubits: 3)
          @qpu = QPU.new(qubits: qubits)
          super("qpu")
        end

        def telemetry
          probs = @qpu.probabilities
          top = probs.each_with_index.max_by { |p, _| p }
          { powered: @powered, qubits: @qpu.qubits, shots: @qpu.shots,
            states: probs.size,
            peak_state: format("%0#{@qpu.qubits}b", top[1]),
            peak_prob: top[0].round(4) }
        end

        protected

        def register_actions
          action(:set_qubits) { |n:| @qpu.qubits = n }
          action(:reset)      { @qpu.reset! }
          action(:h)          { |target:| @qpu.h(target.to_i) }
          action(:x)          { |target:| @qpu.x(target.to_i) }
          action(:z)          { |target:| @qpu.z(target.to_i) }
          action(:cnot)       { |control:, target:| @qpu.cnot(control.to_i, target.to_i) }
          action(:measure)    { @qpu.measure }
          action(:sample)     { |trials: 1000| @qpu.sample(trials.to_i) }
        end
      end
    end
  end
end
