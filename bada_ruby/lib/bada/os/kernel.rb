# frozen_string_literal: true

module Bada
  module OS
    # A process — a running instance of an OS App. Cooperative: each process
    # exposes `step` work and `receive`/`deliver` mailboxes for I/O. State moves
    # new -> ready -> running -> (blocked) -> terminated, driven by the kernel's
    # quantum scheduler.
    class Process
      STATES = %i[new ready running blocked terminated].freeze

      attr_reader :pid, :name, :app, :state, :priority, :inbox, :outbox,
                  :cycles, :exit_value

      def initialize(pid:, name:, app:, priority: 1)
        @pid        = pid
        @name       = name
        @app        = app
        @priority   = priority
        @state      = :new
        @inbox      = []
        @outbox     = []
        @cycles     = 0
        @exit_value = nil
      end

      def state=(s)
        raise ArgumentError, "bad state #{s}" unless STATES.include?(s)

        @state = s
      end

      def ready?      = @state == :ready
      def running?    = @state == :running
      def terminated? = @state == :terminated

      # Send input to the process (syscall write to its stdin).
      def deliver(msg) = @inbox << msg

      # Pull output the process produced (its stdout).
      def receive = @outbox.shift

      # Run one scheduler quantum of work. Apps that define `step` cooperate;
      # otherwise the process simply drains its inbox through the app's `call`.
      def run_quantum(quantum, kernel)
        self.state = :running
        @cycles += quantum
        if @app.respond_to?(:step)
          @app.step(self, kernel)
        else
          while (msg = @inbox.shift)
            @outbox << (@app.respond_to?(:call) ? @app.call(msg) : msg)
          end
        end
        self.state = :ready unless terminated?
      end

      def terminate(value = nil)
        @exit_value = value
        self.state  = :terminated
      end

      def to_h
        { pid: @pid, name: @name, state: @state, priority: @priority,
          cycles: @cycles, inbox: @inbox.size, outbox: @outbox.size }
      end
    end

    # The Kernel — mirrors src/os_sys.txt:
    #
    #   initializeQKernel -> initQMemory, initQProcessMgmt, initQScheduler, initQInterrupts
    #   loopQ             -> callQScheduler, handleQInterrupts
    #
    # It owns the process table, a round-robin **quantum scheduler** (each ready
    # process gets a time quantum per tick, highest priority first), an
    # interrupt queue fed by devices, and a small syscall surface.
    class Kernel
      attr_reader :processes, :interrupts, :ticks, :quantum, :log

      def initialize(hardware:, quantum: 4)
        @hardware   = hardware
        @quantum    = quantum
        @processes  = {}
        @next_pid   = 1
        @interrupts = []
        @ticks      = 0
        @booted     = false
        @log        = []
      end

      # initializeQKernel()
      def boot
        init_qmemory
        init_qprocess_mgmt
        init_qscheduler
        init_qinterrupts
        @booted = true
        logline("Quantum OS started!")   # os_sys.txt
        self
      end

      def booted? = @booted

      # --- syscalls ----------------------------------------------------------

      # spawn — create a process from an app and mark it ready (fork+exec).
      def spawn(name, app, priority: 1)
        pid = @next_pid
        @next_pid += 1
        proc = Process.new(pid: pid, name: name, app: app, priority: priority)
        @hardware.memory.allocate(pid, 256) if @hardware.memory.powered?
        proc.state = :ready
        app.on_spawn(proc, self) if app.respond_to?(:on_spawn)
        @processes[pid] = proc
        logline("spawn ##{pid} #{name}")
        proc
      end

      # kill — terminate and reap a process (free its memory).
      def kill(pid)
        proc = @processes[pid] or return nil
        proc.terminate
        @hardware.memory.free(pid) if @hardware.memory.powered?
        @processes.delete(pid)
        logline("kill ##{pid} #{proc.name}")
        proc
      end

      # write — syscall: deliver input to a process's stdin.
      def write(pid, msg)
        @processes[pid]&.deliver(msg)
      end

      # read — syscall: read a process's produced output.
      def read(pid)
        @processes[pid]&.receive
      end

      # raise_interrupt — a device/app requests attention (IRQ).
      def raise_interrupt(source, payload = nil)
        @interrupts << { source: source, payload: payload, at: @ticks }
      end

      def ps = @processes.values.map(&:to_h)

      def process(pid) = @processes[pid]

      # --- the loop: loopQ() -------------------------------------------------

      # One iteration of loopQ(): reap processes that terminated in an earlier
      # tick (their final output stayed readable for one tick), schedule ready
      # processes, then service IRQs.
      def tick
        @ticks += 1
        reap_terminated
        call_qscheduler
        handle_qinterrupts
        @hardware.cpu.tick(@quantum) if @hardware.cpu.powered?
        @ticks
      end

      def run(ticks)
        ticks.times { tick }
        self
      end

      private

      # callQScheduler — round-robin over ready processes, priority first.
      def call_qscheduler
        ready = @processes.values.select(&:ready?)
                          .sort_by { |p| [-p.priority, p.pid] }
        ready.each { |proc| proc.run_quantum(@quantum, self) }
      end

      # Reap processes terminated in a previous tick, freeing their memory. A
      # process keeps its outbox for one tick after terminating so its final
      # output can still be read.
      def reap_terminated
        @processes.values.select(&:terminated?).each do |proc|
          @hardware.memory.free(proc.pid) if @hardware.memory.powered?
          @processes.delete(proc.pid)
        end
      end

      # handleQInterrupts — drain the IRQ queue to the kernel log / handlers.
      def handle_qinterrupts
        until @interrupts.empty?
          irq = @interrupts.shift
          logline("IRQ #{irq[:source]} #{irq[:payload]}")
        end
      end

      def init_qmemory       = @hardware.memory.power(true)
      def init_qprocess_mgmt = (@processes = {})
      def init_qscheduler    = (@ticks = 0)
      def init_qinterrupts   = (@interrupts = [])

      def logline(msg)
        entry = "[t#{@ticks}] #{msg}"
        @log << entry
        @log.shift while @log.size > 500
        entry
      end
    end
  end
end
