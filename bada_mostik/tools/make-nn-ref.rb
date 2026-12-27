# Bada::NN の、原本 (Ruby) での結果を書き出す。  ruby -E UTF-8:UTF-8 -I bada_ruby/lib bada_mostik/tools/make-nn-ref.rb > bada_mostik/tools/nn-ref.json
require "json"
require "stringio"
require "bada"
require "bada/nn"
include Bada::NN
out = {}
r = Random.new(3)
out[:sort] = (1..160).map { |n| m = [1, 2, 3, 5, n, 1000][n % 6]; k = Array.new(n) { r.rand(m) }; k = k.sort if n % 11 == 0; k = k.sort.reverse if n % 13 == 0; [k, (0...n).sort_by { |i| k[i] }] } +
             [700].flat_map { |n| k = Array.new(n) { r.rand(9) }; f = Array.new(n) { -(r.rand * 3).round(2) }; [[k, (0...n).sort_by { |i| k[i] }], [f, (0...n).sort_by { |i| f[i] }]] }
out[:shuffle] = [[5, 1], [40, 7], [1000, 42]].map { |n, sd| { n: n, seed: sd, order: (0...n).to_a.shuffle(random: Random.new(sd)) } }
out[:fmt] = [0.03125, 2.03125, 0.125, 2.5, 1.5, 0.84375, -0.03125, 1.0 / 3, 2.675, 1e-7, 12345.678949, 0.005, 8.345, 2.665, 0.35, 1.005, 1.015, 9.995, 99.99995, 0.5, 0.0, 3.0, 0.99999, -2.675].map { |v| [v, format("%.4f", v), format("%.2f", v), format("%.3f", v)] }

CORPUS = {
  "ja" => "長い柱 1 本が、下から、円形の舞台を支えている。中央に、菱形の四角形が 1 つある。舞台の上で、柱の影が、ゆっくり回る。\n\n柱は、舞台を支える。舞台は、影を受ける。影は、時間を示す。時間は、柱を古くする。",
  "en" => "The method shows a result. The approach we propose is simple. We show that entropy H = 2.5 is stable. A manifold carries the invariant.\n\nThe cat sat on the mat. The dog sat on the log. The cat saw the dog. The dog saw the cat on the mat.",
  "mix" => (File.read(File.join(__dir__, "..", "..", "bada_ruby", "corpus", "beta_global_manifold.txt"), encoding: "UTF-8")[0, 1500] rescue "")
}
def quiet; old = $stdout; $stdout = StringIO.new; yield; s = $stdout.string; $stdout = old; s; end
out[:chat] = [["ja", 42, 8, :adam, 0.01, ["柱は何を支えるか", "影と時間", "低エントロピーの文は?", "H=2.0 に近い文"]], ["en", 7, 6, :adam, 0.01, ["what does the cat see", "Xi = 0.05", "what can be done", "medium-entropy"]], ["en", 3, 5, :sgd, 0.05, ["the dog"]], ["mix", 42, 3, :adam, 0.01, ["多様体の不変量", "高エントロピー"]]].map do |key, seed, epochs, opt, lr, qs|
  chat = NeuralOmegaChat.new(seed: seed).learn(CORPUS[key])
  log = quiet { chat.train!(epochs: epochs, lr: lr, optimizer: opt) }
  Akashic.reset!
  w = chat.model.params.map(&:to_a)
  greedy = NeuralGenerator.new(chat.model, chat.vocab, context: 2).generate(prompt: qs[0], length: 12)
  topk = NeuralGenerator.new(chat.model, chat.vocab, context: 2).generate(prompt: qs[0], length: 12, sampler: TopKSampler.new(k: 5, temp: 0.9, seed: 5))
  temp = NeuralGenerator.new(chat.model, chat.vocab, context: 2).generate(prompt: qs[0], length: 12, sampler: TemperatureSampler.new(temp: 0.7, seed: 5))
  { corpus: key, text: CORPUS[key], seed: seed, epochs: epochs, optimizer: opt, lr: lr, log: log.split("\n"), vocab: chat.vocab.id_to_token, samples: chat.adapter.sample_array.length,
    sentences: chat.knowledge.sentences.map { |s| [s.text, s.entropy, s.invariant] },
    wsum: w.map { |p| p.flatten.sum }, w2: w[2], logits: chat.model.forward([0, 0]),
    greedy: greedy[:text], topk: topk[:text], temp: temp[:text], asks: qs.map { |q| [q, chat.ask(q, length: 16)] }, akashic: Akashic.instance.size, memento: JSON.parse(JSON.generate("vocab" => chat.vocab.to_h, "config" => { "dim" => 16, "context" => 2, "hidden" => 32 }, "model" => chat.model.to_memento)) }
end
out[:chat].each_with_index { |c, i| c.delete(:memento) unless i == 0 }
out[:chat].each { |c| c[:text] = nil if c[:corpus] == "mix" }   # 原本の資料の文章は、ここに写さない (テストが、原本のファイルから読む)
# 層と、語の選び方の、小さな確かめ
m = LanguageModelBuilder.mlp_lm(vocab: 7, dim: 3, context: 2, hidden: 4, seed: 9)
loss = CrossEntropySoftmax.new
l1 = loss.forward(m.forward([1, 4]), 3); m.zero_grad!; m.backward(loss.backward)
ets = EntropyTargetSampler.new(target_h: 1.5, seed: 4)
lg = [0.3, -1.2, 2.5, 0.0, 1.1, -0.4, 0.9]
out[:small] = { init: m.params.map(&:to_a), loss: l1, grads: m.params.map(&:grad), temps: [0.5, 1.0, 1.5, 2.0, 2.5].map { |h| ets.temperature_for(lg, h) }, picks: Array.new(30) { ets.pick(lg) },
                correct: [[3.0, 1.0, 2.0], [2.5, 2.5, 2.5], [0.1, 5.0, 2.55], [1.0, 2.0, 3.0, 100.0]].map { |s| [s, Bada::ErrorCorrection.correct(s)[:value], Bada::ErrorCorrection.correct(s)[:residual]] },
                certify: ["長い柱 1 本", "the cat sat on the mat", "a"].map { |t| c = Bada::ErrorCorrection.certify_invariant(t); [t, c[:certified], c[:conserved]] } }
puts JSON.generate(out)
