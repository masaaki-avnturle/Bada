# frozen_string_literal: true

# Load the engines these apps wrap. require_relative is idempotent, so this is
# harmless when the full `bada` library is already loaded.
require_relative "../manifold"
require_relative "../language"
require_relative "../chat"
require_relative "../info_engine"
require_relative "../penrose"
require_relative "../nn"
require_relative "../web"

module Bada
  module OS
    # The uniform OS application interface. Every app built elsewhere in this
    # repo is wrapped as an App with a lazy factory, so the OS can list, launch
    # and run them as processes without paying their cost until used.
    #
    #   app = App.new("xi", "Entropy meter") { Bada::Manifold }
    #   app.launch
    #   app.call("global differential manifold")   # => measurement text
    class App
      attr_reader :name, :title

      def initialize(name, title, &factory)
        @name    = name.to_s
        @title   = title
        @factory = factory
        @engine  = nil
        @caller  = nil
      end

      # How the app responds to input once launched (set via `on_call`).
      def on_call(&block)
        @caller = block
        self
      end

      def launch
        @engine ||= @factory.call
        self
      end

      def launched? = !@engine.nil?

      def engine
        launch
        @engine
      end

      # Run one request through the app and return its textual output.
      def call(input = "")
        launch
        if @caller
          @caller.call(@engine, input.to_s)
        elsif @engine.respond_to?(:call)
          @engine.call(input.to_s)
        else
          @engine.to_s
        end
      end

      def to_h = { name: @name, title: @title, launched: launched? }
    end

    # The registry of all unified applications — every engine in this repo,
    # mounted as an OS app. This is the "combine all apps made in Code" piece.
    class AppRegistry
      def initialize
        @apps = {}
        register_builtins
      end

      def register(app) = (@apps[app.name] = app)
      def [](name)      = @apps[name.to_s]
      def names         = @apps.keys
      def all           = @apps.values
      def each(&b)      = @apps.each_value(&b)

      private

      def register_builtins
        # Entropy / manifold invariant meter.
        register(App.new("xi", "Ξ entropy & manifold meter") { Bada::Manifold }
          .on_call do |m, input|
            s = m.invariant(input)
            format("H=%.4f bits  M=%.4f  N=%d  Ξ=%.4f",
                   s[:entropy], s[:manifold_integral], s[:extent], s[:invariant])
          end)

        # The Bada operator language interpreter.
        register(App.new("bada", "Bada language interpreter") { Bada::Interpreter.new }
          .on_call { |interp, src| interp.run(src).join("\n") })

        # OmegaChat — the ChatGPT branch (entropy-driven QA/generation).
        register(App.new("omega", "OmegaChat (ChatGPT 分派)") { Bada::OmegaChat.new }
          .on_call { |chat, q| chat.ask(q) })

        # The from-scratch neural-network LLM (unknown engine).
        register(App.new("neural", "Neural LLM (pure-Ruby backprop)") do
          Bada::NN::NeuralOmegaChat.new(seed: 42)
        end.on_call { |chat, q| chat.ask(q) })

        # Information-generation engine (Thurston/catastrophe/millennium).
        register(App.new("info", "InfoEngine (geometry → information)") { Bada::InfoEngine.new }
          .on_call { |engine, q| engine.render(q) })

        # Penrose graphical-notation studio.
        register(App.new("penrose", "Penrose diagram studio") { Bada::Penrose::Studio.new }
          .on_call do |studio, drawing|
            if drawing.strip.empty?
              Bada::Penrose::Palette.render
            else
              studio.draw(drawing)
              studio.report(question: "What does this diagram compute?")
            end
          end)

        # The Rails-equivalent web framework's demo blog — runs *as an OS app*.
        register(App.new("web", "Bada::Web blog (Rails-equivalent)") { Bada::Web.demo_app }
          .on_call do |app, path|
            path = "/" if path.strip.empty?
            res = app.get(path)
            "HTTP #{res.status}\n#{res.body}"
          end)
      end
    end
  end
end
