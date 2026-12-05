# frozen_string_literal: true

module Bada
  module Lang
    # Tuple — the immutable (書き換え不可) record of the Bada language.
    #
    #   let t <- tuple("post", "masaaki", "こんにちは")
    #   t[0]            # => "post"
    #   set_at(t, 0, x) # => error: tuple は書き換え不可
    #
    # A tuple is deep-frozen at construction: neither its slots nor the strings
    # inside them can be changed afterwards. The only way to "change" one is to
    # make a NEW tuple — which is exactly what the chat ledger exploits: every
    # rewrite leaves the old tuple behind as history.
    class Tuple < Array
      def self.of(elems)
        t = new(elems.map { |e| freeze_deep(e) })
        t.freeze
      end

      def self.freeze_deep(v)
        case v
        when Tuple then v
        when String then v.frozen? ? v : v.dup.freeze
        when Array then of(v)
        when Hash then v.to_h { |k, x| [freeze_deep(k), freeze_deep(x)] }.freeze
        else v
        end
      end

      def to_s = "(#{map { |e| e.is_a?(String) ? e.inspect : e.to_s }.join(', ')})"
      alias inspect to_s
    end

    # Raised when a program tries to rewrite a tuple.
    class ImmutableError < StandardError
      def initialize(op = "書き換え")
        super("Bada: tuple は書き換え不可です（#{op} はできません。新しい tuple を作って履歴に push してください）")
      end
    end
  end
end
