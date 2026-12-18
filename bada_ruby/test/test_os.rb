# frozen_string_literal: true

require "minitest/autorun"
require_relative "../lib/bada"

# Tests for Bada::OS — the Bada 9W quantum OS simulator: QPU, hardware control
# panel, kernel scheduler, reviser (live revision + transpiler), unified apps,
# shell, and the web control-panel console.
class TestQPU < Minitest::Test
  def test_hadamard_superposition
    q = Bada::OS::QPU.new(qubits: 1)
    q.h(0)
    probs = q.probabilities
    assert_in_delta 0.5, probs[0], 1e-9
    assert_in_delta 0.5, probs[1], 1e-9
  end

  def test_x_gate_flips
    q = Bada::OS::QPU.new(qubits: 1)
    q.x(0)
    assert_equal "1", q.measure(Random.new(7))
  end

  def test_cnot_entangles_into_bell_pair
    q = Bada::OS::QPU.new(qubits: 2)
    q.h(0).cnot(0, 1)
    probs = q.probabilities
    assert_in_delta 0.5, probs[0], 1e-9    # |00>
    assert_in_delta 0.5, probs[3], 1e-9    # |11>
    assert_in_delta 0.0, probs[1], 1e-9
    assert_in_delta 0.0, probs[2], 1e-9

    hist = q.sample(2000, Random.new(1))   # only correlated outcomes appear
    assert_equal %w[00 11], hist.keys.sort
  end
end

class TestHardware < Minitest::Test
  def setup
    @panel = Bada::OS::Hardware::ControlPanel.new
  end

  def test_power_control
    @panel.power("cpu", false)
    refute @panel.cpu.powered?
    assert_raises(Bada::OS::Hardware::Device::PowerError) { @panel.cpu.operate(:set_clock, ghz: 5) }
    @panel.power("cpu", true)
    @panel.cpu.operate(:set_clock, ghz: 5.0)
    assert_in_delta 5.0, @panel.cpu.clock_ghz, 1e-9
  end

  def test_gravity_drive_lifts_off_when_thrust_exceeds_g
    g = @panel.gravity
    g.operate(:engage, thrust: 12.0)      # > 9.8 → net accel upward
    assert g.net_acceleration.negative?
    5.times { g.operate(:step, dt: 1.0) }
    assert g.telemetry[:airborne], "craft should be airborne"
  end

  def test_akashic_disk_backed_by_tuplespace
    @panel.disk.write("notes/a", "global differential manifold")
    assert_equal "global differential manifold", @panel.disk.read("notes/a")
    assert_equal 1, @panel.disk.telemetry[:files]
    assert_includes @panel.disk.entries.first.keys, :xi
  end

  def test_qpu_device_actions
    qd = @panel.qpu
    qd.operate(:set_qubits, n: 2)
    qd.operate(:h, target: 0)
    qd.operate(:cnot, control: 0, target: 1)
    hist = qd.operate(:sample, trials: 500)
    assert_equal %w[00 11], hist.keys.sort
  end
end

class TestKernel < Minitest::Test
  def setup
    @panel  = Bada::OS::Hardware::ControlPanel.new
    @kernel = Bada::OS::Kernel.new(hardware: @panel).boot
  end

  def test_boot_logs_quantum_os_started
    assert @kernel.booted?
    assert(@kernel.log.any? { |l| l.include?("Quantum OS started") })
  end

  def test_spawn_run_and_reap
    # An echo app that terminates after producing output.
    app = Object.new
    def app.step(proc, _k)
      while (m = proc.inbox.shift)
        proc.outbox << "echo:#{m}"
      end
      proc.terminate if proc.outbox.any?
    end
    proc = @kernel.spawn("echo", app)
    assert_equal :ready, proc.state
    @kernel.write(proc.pid, "hi")
    @kernel.tick
    assert_equal "echo:hi", @kernel.read(proc.pid)
    @kernel.tick # terminated process is reaped
    assert_nil @kernel.process(proc.pid)
  end

  def test_priority_scheduling_order
    order = []
    low  = make_recorder(order, :low)
    high = make_recorder(order, :high)
    @kernel.spawn("low", low, priority: 1)
    @kernel.spawn("high", high, priority: 9)
    @kernel.tick
    assert_equal %i[high low], order
  end

  def test_interrupts_drain_to_log
    @kernel.raise_interrupt(:keyboard, "key:A")
    @kernel.tick
    assert(@kernel.log.any? { |l| l.include?("IRQ keyboard") })
  end

  private

  def make_recorder(order, tag)
    app = Object.new
    app.define_singleton_method(:step) { |_proc, _k| order << tag }
    app
  end
end

class TestReviser < Minitest::Test
  def setup
    @r = Bada::OS::Reviser.new
  end

  def test_method_registry_store_and_call
    @r.def_method("add") { |a, b| a + b }
    assert @r.method?("add")
    assert_equal 5, @r.call_method("add", 2, 3)
    @r.undef_method("add")
    refute @r.method?("add")
    assert_raises(Bada::OS::Reviser::NoSuchMethod) { @r.call_method("add", 1, 1) }
  end

  def test_live_revision_hot_patches_and_undoes
    dev = Bada::OS::Hardware::CPU.new
    original = dev.telemetry
    handle = @r.revise(dev, :telemetry) { { patched: true } }
    assert_equal({ patched: true }, dev.telemetry)
    handle.undo
    assert_equal original.keys.sort, dev.telemetry.keys.sort
  end

  def test_transpile_to_three_languages
    src = "set g = 2.5\ng <- \"manifold\"\nprint g"
    assert_includes @r.revise_to(:ruby, src), "g = Bada.val(2.5)"
    assert_includes @r.revise_to(:ruby, src), "puts g"
    assert_includes @r.revise_to(:python, src), "print(g)"
    assert_includes @r.revise_to(:javascript, src), "console.log(g);"
    assert_includes @r.revise_to(:python, src), "'manifold'"
  end

  def test_extension_install_via_reviser
    sys = Bada::OS::System.boot
    ext = Bada::OS::Extension.new("greeter") do |system, reviser|
      reviser.def_method("greet") { |who| "hello #{who}" }
      system.apps.register(Bada::OS::App.new("greet", "Greeter") { reviser }
        .on_call { |rv, input| rv.call_method("greet", input) })
    end
    sys.install(ext)
    assert_includes sys.reviser.installed, "greeter"
    assert_equal "hello bada", sys.run_app("greet", "bada")
  end
end

class TestSystemAndShell < Minitest::Test
  def setup
    @sys = Bada::OS::System.boot
    @sh  = @sys.shell
  end

  def test_boot_status_lists_all_unified_apps
    names = @sys.apps.names
    %w[xi bada omega neural info penrose web].each { |n| assert_includes names, n }
  end

  def test_shell_runs_unified_apps
    out = @sh.exec("open xi global differential manifold")
    assert_match(/Ξ=/, out)
    assert_match(/\d+\.\d+/, @sh.exec("open bada set g = 3.0\nprint g"))
  end

  def test_web_app_runs_inside_os_as_a_process
    # The Rails-equivalent blog, launched as an OS app.
    out = @sys.run_app("web", "/")
    assert_match(/HTTP 200/, out)
    assert_includes out, "Bada::Web Blog"
  end

  def test_shell_quantum_bell_command
    out = @sh.exec("bell")
    assert_match(/Bell pair/, out)
    refute_match(/"01"|"10"/, out) # only correlated outcomes
  end

  def test_shell_launch_tick_ps
    @sh.exec("launch xi")
    assert_match(/ran 1 tick/, @sh.exec("tick 1"))
    assert_match(/xi/, @sh.exec("ps"))
  end

  def test_shell_transpile_and_panel
    assert_includes @sh.exec("transpile ruby set g = 1; print g"), "puts g"
    assert_match(/qpu:/, @sh.exec("panel"))
  end
end

class TestWebConsole < Minitest::Test
  def setup
    @sys = Bada::OS::System.boot
    @app = Bada::OS::WebConsole.build(@sys)
  end

  def test_desktop_renders
    res = @app.get("/")
    assert_equal 200, res.status
    assert_includes res.body, "Bada 9W"
    assert_includes res.body, "Hardware Control Panel"
    assert_includes res.body, "Applications"
  end

  def test_operate_qpu_from_web
    @app.post("/op/qpu/reset")
    res = @app.post("/op/qpu/h", headers: ctype, body: "target=0")
    assert_equal 200, res.status
    assert_includes res.body, "qpu.h"
  end

  def test_run_app_from_web
    res = @app.post("/app/xi", headers: ctype, body: "input=global+manifold")
    assert_equal 200, res.status
    assert_includes res.body, "xi output"
  end

  def test_gravity_control_from_web
    res = @app.post("/op/gravity_drive/engage", headers: ctype, body: "thrust=12")
    assert_includes res.body, "gravity_drive.engage"
  end

  def test_transpile_from_web
    res = @app.post("/transpile", headers: ctype, body: "lang=python&source=set+g+%3D+2")
    assert_includes res.body, "Reviser"
  end

  private

  def ctype = { "Content-Type" => "application/x-www-form-urlencoded" }
end
