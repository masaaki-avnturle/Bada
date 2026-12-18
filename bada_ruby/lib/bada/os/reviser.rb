# frozen_string_literal: true

module Bada
  module OS
    # The Reviser — the extension engine of the Bada quantum OS.
    #
    # It has the two faces the repo describes:
    #
    #  1. A live method registry (src/reviser2.java): `def_method`/`call_method`
    #     store implementations in a database instead of overwriting them, so
    #     capabilities can be added or removed at runtime. `revise` goes further
    #     and hot-patches a *live object* — redefining a method on a running
    #     device or app without restarting the OS (quantum live revision).
    #
    #  2. A cross-language transpiler (src/lang_structure.om): `revise_to`
    #     parses Bada operator source and emits equivalent Ruby / Python /
    #     JavaScript — "parse, transform to a target AST, emit code".
    #
    # Extensions (plugins) are installed through the Reviser: an Extension's
    # `install` is handed the running System and uses the Reviser to add apps,
    # register methods, and revise devices.
    class Reviser
      attr_reader :methods, :revisions, :extensions

      def initialize(system = nil)
        @system     = system
        @methods    = {}   # name => callable         (reviser2.java registry)
        @revisions  = []   # audit log of live patches
        @extensions = {}   # name => Extension
      end

      # --- method registry (reviser2.java) -----------------------------------

      # Store a method implementation (does not overwrite Ruby methods).
      def def_method(name, &impl)
        @methods[name.to_s] = impl
        name.to_s
      end

      def undef_method(name) = @methods.delete(name.to_s)

      def call_method(name, *args, **kwargs)
        impl = @methods[name.to_s] or
          raise NoSuchMethod, "Method #{name} not found"
        kwargs.empty? ? impl.call(*args) : impl.call(*args, **kwargs)
      end

      def method?(name) = @methods.key?(name.to_s)

      class NoSuchMethod < StandardError; end

      # --- live revision (hot-patch a running object) ------------------------

      # Redefine `method_name` on the live object `target`, in place. The block
      # becomes the new implementation. Returns a handle that can `undo`.
      def revise(target, method_name, note: nil, &new_impl)
        had = target.respond_to?(method_name, true)
        original = had ? capture_original(target, method_name) : nil
        target.define_singleton_method(method_name, &new_impl)
        rec = { target: target.class.name, method: method_name.to_s,
                note: note, at: Time.now, original: original }
        @revisions << rec
        Revision.new(target, method_name, original)
      end

      # A handle returned by `revise`, able to restore the original.
      class Revision
        def initialize(target, method_name, original)
          @target = target
          @method = method_name
          @original = original
        end

        def undo
          if @original
            orig = @original
            @target.define_singleton_method(@method) { |*a, **k| orig.call(*a, **k) }
          else
            @target.singleton_class.send(:remove_method, @method)
          end
          true
        rescue NameError
          false
        end
      end

      # --- cross-language transpiler (lang_structure.om) ---------------------

      # Transpile Bada source to :ruby, :python or :javascript.
      def revise_to(language, bada_source)
        ast = parse_bada(bada_source)
        emit(language.to_sym, ast)
      end

      # Parse Bada's line-oriented operator language into a tiny AST.
      def parse_bada(source)
        source.each_line.filter_map do |raw|
          line = raw.strip.sub(/#.*\z/, "").strip
          next if line.empty?

          case line
          when /\Aset\s+(\w+)\s*=\s*(.+)\z/        then [:set, $1, $2.strip]
          when /\A(\w+)\s*<-\s*(.+)\z/             then [:left, $1, $2.strip]
          when /\A(\w+)\s*-<\s*(.+)\z/             then [:integral, $1, $2.strip]
          when /\A(\w+)\s*>-\s*(.+)\z/             then [:right, $1, $2.strip]
          when /\A(?:Omega|Ω)::push\s+(\w+)(?:\s+as\s+(\w+))?\z/ then [:push, $1, $2]
          when /\Aprint\s+(.+)\z/                  then [:print, $1.strip]
          else [:raw, line]
          end
        end
      end

      private

      def emit(language, ast)
        case language
        when :ruby       then emit_ruby(ast)
        when :python     then emit_python(ast)
        when :javascript then emit_javascript(ast)
        else raise ArgumentError, "unknown target language #{language}"
        end
      end

      # Each target gets a tiny runtime shim implementing the Bada operators,
      # then one statement per Bada line — a faithful cross-language revision.
      def emit_ruby(ast)
        body = ast.map do |node|
          case node
          in [:set, v, e]        then "#{v} = Bada.val(#{rb_expr(e)})"
          in [:left, v, e]       then "#{v} = Bada.left_act(#{v}, #{rb_expr(e)})"
          in [:integral, v, e]   then "#{v} = Bada.integral(#{v}, #{rb_expr(e)})"
          in [:right, v, e]      then "#{v} = Bada.right_act(#{v}, #{rb_expr(e)})"
          in [:push, v, k]       then "Omega.push(#{v}, #{k ? "\"#{k}\"" : 'nil'})"
          in [:print, e]         then "puts #{rb_expr(e)}"
          in [:raw, l]           then "# #{l}"
          end
        end.join("\n")
        "# transpiled from Bada by the Reviser\n#{body}\n"
      end

      def emit_python(ast)
        body = ast.map do |node|
          case node
          in [:set, v, e]        then "#{v} = bada.val(#{py_expr(e)})"
          in [:left, v, e]       then "#{v} = bada.left_act(#{v}, #{py_expr(e)})"
          in [:integral, v, e]   then "#{v} = bada.integral(#{v}, #{py_expr(e)})"
          in [:right, v, e]      then "#{v} = bada.right_act(#{v}, #{py_expr(e)})"
          in [:push, v, k]       then "omega.push(#{v}, #{k ? "'#{k}'" : 'None'})"
          in [:print, e]         then "print(#{py_expr(e)})"
          in [:raw, l]           then "# #{l}"
          end
        end.join("\n")
        "# transpiled from Bada by the Reviser\n#{body}\n"
      end

      def emit_javascript(ast)
        body = ast.map do |node|
          case node
          in [:set, v, e]        then "let #{v} = bada.val(#{js_expr(e)});"
          in [:left, v, e]       then "#{v} = bada.leftAct(#{v}, #{js_expr(e)});"
          in [:integral, v, e]   then "#{v} = bada.integral(#{v}, #{js_expr(e)});"
          in [:right, v, e]      then "#{v} = bada.rightAct(#{v}, #{js_expr(e)});"
          in [:push, v, k]       then "omega.push(#{v}, #{k ? "\"#{k}\"" : 'null'});"
          in [:print, e]         then "console.log(#{js_expr(e)});"
          in [:raw, l]           then "// #{l}"
          end
        end.join("\n")
        "// transpiled from Bada by the Reviser\n#{body}\n"
      end

      # Expression rendering: numbers pass through, bare identifiers become
      # variable references, and "quoted" Bada strings become target-language
      # string literals.
      def rb_expr(src)
        s = src.strip
        return s if number?(s) || identifier?(s)
        return inner(s).inspect if quoted?(s)

        s.inspect
      end

      def py_expr(src)
        s = src.strip
        return s if number?(s) || identifier?(s)
        return "'#{inner(s).gsub("'", "\\\\'")}'" if quoted?(s)

        "'#{s.gsub("'", "\\\\'")}'"
      end

      def js_expr(src)
        s = src.strip
        return s if number?(s) || identifier?(s)
        return inner(s).inspect if quoted?(s)

        s.inspect
      end

      def number?(s)     = s =~ /\A[-+]?\d+(?:\.\d+)?\z/
      def identifier?(s) = s =~ /\A[A-Za-z_]\w*\z/
      def quoted?(s)     = s =~ /\A".*"\z/m
      def inner(s)       = s[1..-2]

      def capture_original(target, method_name)
        m = target.method(method_name)
        ->(*args, **kwargs) { kwargs.empty? ? m.call(*args) : m.call(*args, **kwargs) }
      rescue NameError
        nil
      end

      public

      # --- extensions / plugins ----------------------------------------------

      # Install an Extension, handing it the Reviser + System so it can add
      # apps, register methods, and revise devices.
      def install(extension)
        extension.install(@system, self)
        @extensions[extension.name] = extension
        extension.name
      end

      def installed = @extensions.keys
    end

    # An extension (plugin). Subclass and implement `install(system, reviser)`,
    # or build one inline with a block.
    class Extension
      attr_reader :name

      def initialize(name, &installer)
        @name = name.to_s
        @installer = installer
      end

      def install(system, reviser)
        @installer&.call(system, reviser)
      end
    end
  end
end
