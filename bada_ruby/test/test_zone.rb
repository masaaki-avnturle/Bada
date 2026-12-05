# encoding: UTF-8
# frozen_string_literal: true

require "minitest/autorun"
require "stringio"
require "net/http"
require "tmpdir"
require "json"
require "socket"
require_relative "../lib/bada"

# The ultra-network zone:// protocol ported into the bada-chat variant
# (bada/std/zone.bada) and the chat nodes talking to each other with it.
class TestZoneProtocol < Minitest::Test
  def bada(src)
    d = Bada::Lang::ChatWeb.dialect(name: "zone-test", peers: { "bada.or.jp" => ["127.0.0.1:1", "figure8"] })
    Bada::Lang.run(%(import "std/zone.bada"\n#{src}), base_dir: Bada::Lang.library_root, dialect: d, out: StringIO.new).output
  end

  # values produced by the reference implementation (bada_gui_ide/browser/zone-lib.bada)
  def test_bit_exact_with_the_reference_runtime
    out = bada(<<~B)
      print Zone.jones_key("trefoil")
      print Zone.jones_key("figure8")
      print str(Zone.zone_id("zone://url.or.jp/"))
      let g <- Zone.seal("zone-shield-selftest あ", Zone.jones_key("trefoil"), 7)
      print str(g[0][[0..4]]) + " " + g[2]
    B
    assert_equal ["919492", "400638", "1546", "[24483, 33352, 22922, 50532, 63248] 606016556"], out
  end

  def test_seal_open_roundtrip_tamper_and_wrong_knot
    out = bada(<<~B)
      let k <- Zone.jones_key("trefoil")
      let g <- Zone.seal("結び目が鍵 🪢", k, 42)
      print Zone.open(g, k)
      print str(Zone.open(g, Zone.jones_key("figure8")))
      set_at(g[0], 0, mod(g[0][0] + 1, 65536))
      print str(Zone.open(g, k))
    B
    assert_equal ["結び目が鍵 🪢", "nil", "nil"], out
  end

  def test_parse_ring_and_qkd
    out = bada(<<~B)
      print str(Zone.parse("zone://a.or.jp/x/y")) + str(Zone.parse("zone://a.or.jp")) + str(Zone.parse("https://a.or.jp/"))
      print str(len(Zone.net())) + " " + str(Zone.route(Zone.net(), Zone.net()[1][1]))
      print str(Zone.qkd()[0])
    B
    assert_equal "[a.or.jp, /x/y][a.or.jp, /]nil", out[0]
    assert_match(/\A2 \[chat\.or\.jp(, bada\.or\.jp)?\]\z/, out[1])
    assert_equal "true", out[2]
  end
end

class TestZoneNetwork < Minitest::Test
  Node = Struct.new(:server, :thread, :dir, :port)

  def free_port
    s = TCPServer.new("127.0.0.1", 0)
    s.addr[1].tap { s.close }
  end

  def setup
    @pa = free_port
    @pb = free_port
    @peers = { "chat.or.jp" => ["127.0.0.1:#{@pa}", "trefoil"], "bada.or.jp" => ["127.0.0.1:#{@pb}", "figure8"] }
    @a = boot(@pa, "chat.or.jp", "trefoil")
    @b = boot(@pb, "bada.or.jp", "figure8")
  end

  def teardown
    [@a, @b].each do |n|
      n.server.stop
      n.thread.join(2)
      FileUtils.remove_entry(n.dir)
    end
  end

  def boot(port, zone, knot)
    dir = Dir.mktmpdir("bada-zone")
    ready = Queue.new
    th = Thread.new do
      Bada::Lang::ChatWeb.run(port: port, dir: dir, out: StringIO.new, zone: zone, knot: knot, peers: @peers,
                              on_listen: ->(s) { ready << s })
    rescue StandardError => e
      ready << e
    end
    server = ready.pop
    raise server if server.is_a?(Exception)
    Node.new(server, th, dir, port)
  end

  def get(node, path) = Net::HTTP.new("127.0.0.1", node.port).get(path)
  def page(node, path) = get(node, path).body.force_encoding("UTF-8")
  def post(node, path, form) = Net::HTTP.new("127.0.0.1", node.port).post(path, URI.encode_www_form(form))
  def zone(node, url, extra = "") = page(node, "/zone?url=#{URI.encode_www_form_component(url)}#{extra}")

  def test_one_node_reads_another_zone_sealed
    post(@a, "/post", author: "正明", body: "chat ゾーンの秘密のコメント")
    wire = get(@a, "/zone/wire?url=#{URI.encode_www_form_component('zone://chat.or.jp/')}")
    assert_equal "200", wire.code
    refute_includes wire.body.force_encoding("UTF-8"), "秘密"     # only ciphertext travels
    rec = JSON.parse(wire.body)
    assert_kind_of Array, rec["ct"]
    seen = zone(@b, "zone://chat.or.jp/")
    assert_includes seen, "chat ゾーンの秘密のコメント"
    assert_includes seen, "919492"                                 # opened with chat.or.jp's trefoil key
    assert_includes zone(@b, "zone://chat.or.jp/history"), "[post]"
  end

  def test_own_zone_tamper_and_unknown_zone
    post(@a, "/post", body: "hello zone")
    assert_includes zone(@a, "zone://chat.or.jp/"), "hello zone"
    assert_includes zone(@a, "zone://chat.or.jp/", "&tamper=1"), "409 zone-guard-reject"
    assert_includes zone(@a, "zone://ghost.or.jp/"), "404 zone-not-found"
    assert_includes zone(@a, "zone://chat.or.jp/nope"), "404 zone-not-found"
    assert_includes zone(@a, "https://example.com/"), "400 bad-zone"
  end

  def test_rewritten_versions_are_readable_over_zone
    post(@a, "/post", body: "foo bar")
    post(@a, "/comment/1/revise", pattern: "foo", repl: "baz")
    versions = zone(@b, "zone://chat.or.jp/comment/1")
    assert_includes versions, "foo bar"
    assert_includes versions, "baz bar"
    assert_includes versions, "s/foo/baz/"
  end

  def test_sealed_push_to_another_zone_and_replay_is_refused
    r = post(@b, "/zone/push", host: "chat.or.jp", author: "綾", body: "bada から封緘して push")
    assert_includes r.body.force_encoding("UTF-8"), "封緘して push しました"
    chat = page(@a, "/")
    assert_includes chat, "bada から封緘して push"
    assert_includes chat, "綾@bada.or.jp"
    ledger = File.readlines(File.join(@a.dir, "ledger.jsonl")).map { |l| JSON.parse(l)["t"] }
    assert_equal ["push", "綾@bada.or.jp", "bada から封緘して push"], ledger.last[0, 3]

    # a record sealed with the wrong knot, and a replayed record, are both refused
    d = Bada::Lang::ChatWeb.dialect(name: "zone-forge")
    out = Bada::Lang.run(<<~B, base_dir: Bada::Lang.library_root, dialect: d, out: StringIO.new).output
      import "std/zone.bada"
      let bad <- Zone.seal(Json.dump({from: "evil", author: "x", body: "forged"}), Zone.jones_key("figure8"), 9)
      print Json.dump({url: "zone://chat.or.jp/push", ct: bad[0], salt: bad[1], tag: bad[2]})
      let ok <- Zone.seal(Json.dump({from: "x.or.jp", author: "x", body: "once"}), Zone.jones_key("trefoil"), 9)
      print Json.dump({url: "zone://chat.or.jp/push", ct: ok[0], salt: ok[1], tag: ok[2]})
    B
    http = Net::HTTP.new("127.0.0.1", @a.port)
    assert_equal "409", http.post("/zone/wire", out[0]).code
    assert_equal "201", http.post("/zone/wire", out[1]).code
    assert_equal "409", http.post("/zone/wire", out[1]).code
    refute_includes page(@a, "/"), "forged"
  end

  def test_page_stays_readable_from_the_peer_store_when_origin_is_down
    post(@a, "/post", body: "発行元が落ちても読める")
    assert_includes zone(@b, "zone://chat.or.jp/"), "発行元が落ちても読める"
    @a.server.stop
    @a.thread.join(2)
    again = zone(@b, "zone://chat.or.jp/")
    assert_includes again, "発行元が落ちても読める"
    assert_includes again, "保管分"
    @a = boot(@pa, "chat.or.jp", "trefoil").tap { FileUtils.remove_entry(@a.dir) }
  end

  def test_zone_urls_in_comments_link_to_the_gateway
    post(@a, "/post", body: "zone://bada.or.jp/history を参照")
    assert_includes page(@a, "/"), "<a href='/zone?url=zone://bada.or.jp/history'>zone://bada.or.jp/history</a>"
  end
end
