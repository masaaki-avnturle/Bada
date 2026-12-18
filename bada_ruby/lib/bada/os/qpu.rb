# frozen_string_literal: true

module Bada
  module OS
    # QPU — the Quantum Processing Unit. A real (if tiny) pure-Ruby statevector
    # quantum simulator, the hardware behind os_sys.txt's "qubit registers /
    # quantum gates". `n` qubits are held as a 2^n complex amplitude vector,
    # initialised to |00…0>. Gates are applied by amplitude mixing; `measure`
    # collapses the register probabilistically (Born rule).
    #
    #   q = Bada::OS::QPU.new(qubits: 2)
    #   q.h(0).cnot(0, 1)          # build a Bell pair
    #   q.probabilities            # ~[0.5, 0, 0, 0.5]
    #   q.measure                  # => "00" or "11" (correlated)
    class QPU
      attr_reader :qubits, :amplitudes, :shots

      def initialize(qubits: 3)
        @qubits = qubits
        @shots  = 0
        reset!
      end

      # Reset to |00…0>.
      def reset!
        @amplitudes = Array.new(1 << @qubits, Complex(0.0, 0.0))
        @amplitudes[0] = Complex(1.0, 0.0)
        self
      end

      # Resize the register (operable from the control panel), clearing state.
      def qubits=(n)
        n = n.to_i.clamp(1, 12)
        @qubits = n
        reset!
        n
      end

      # --- single-qubit gates ------------------------------------------------

      INV_SQRT2 = 1.0 / Math.sqrt(2)

      # Hadamard — creates superposition.
      def h(target)
        apply1(target, [[INV_SQRT2, INV_SQRT2], [INV_SQRT2, -INV_SQRT2]])
      end

      # Pauli-X (NOT).
      def x(target)
        apply1(target, [[0, 1], [1, 0]])
      end

      # Pauli-Z (phase flip).
      def z(target)
        apply1(target, [[1, 0], [0, -1]])
      end

      # Pauli-Y.
      def y(target)
        apply1(target, [[0, Complex(0, -1)], [Complex(0, 1), 0]])
      end

      # --- two-qubit gate ----------------------------------------------------

      # Controlled-NOT — entangles control and target.
      def cnot(control, target)
        new_amp = @amplitudes.dup
        each_basis do |i|
          next unless bit(i, control) == 1

          j = i ^ (1 << target)
          new_amp[j] = @amplitudes[i]
        end
        # also carry through the unflipped branch
        each_basis do |i|
          new_amp[i] = @amplitudes[i] if bit(i, control).zero?
        end
        @amplitudes = new_amp
        self
      end

      # --- measurement -------------------------------------------------------

      # Probability of each basis state (|amplitude|^2).
      def probabilities
        @amplitudes.map { |a| (a.abs**2) }
      end

      # Collapse the whole register, returning a bitstring (qubit n-1 … 0).
      def measure(rng = Random)
        r = rng.rand
        acc = 0.0
        probabilities.each_with_index do |p, i|
          acc += p
          next unless r <= acc

          collapse_to(i)
          @shots += 1
          return format("%0#{@qubits}b", i)
        end
        # numerical fallback
        collapse_to(@amplitudes.size - 1)
        format("%0#{@qubits}b", @amplitudes.size - 1)
      end

      # Run the same prepared circuit many times to get an empirical histogram.
      def sample(trials, rng = Random)
        snapshot = @amplitudes.dup
        hist = Hash.new(0)
        trials.times do
          @amplitudes = snapshot.dup
          hist[measure(rng)] += 1
        end
        @amplitudes = snapshot
        hist
      end

      private

      def collapse_to(i)
        @amplitudes = Array.new(@amplitudes.size, Complex(0.0, 0.0))
        @amplitudes[i] = Complex(1.0, 0.0)
      end

      def each_basis
        (0...@amplitudes.size).each { |i| yield i }
      end

      def bit(i, pos) = (i >> pos) & 1

      # Apply a 2x2 gate matrix to one qubit by mixing paired amplitudes.
      def apply1(target, m)
        new_amp = @amplitudes.dup
        each_basis do |i|
          next unless bit(i, target).zero?

          j = i | (1 << target)       # partner with target bit = 1
          a0 = @amplitudes[i]
          a1 = @amplitudes[j]
          new_amp[i] = m[0][0] * a0 + m[0][1] * a1
          new_amp[j] = m[1][0] * a0 + m[1][1] * a1
        end
        @amplitudes = new_amp
        self
      end
    end
  end
end
