#!/usr/bin/env ruby
# frozen_string_literal: true

# Bada 9W desktop launcher — boots the quantum-OS control panel (served by the
# pure-Ruby Bada::Web stack) and opens it in the system browser. This single
# launcher is shared by the Linux (.deb/.tar.gz) and Windows (.zip) packages;
# each package places the gem's `lib/` directory next to this file.
#
#   ruby launch.rb [port]        # default port 9000, or $BADA_PORT

require "socket"
require "rbconfig"

$LOAD_PATH.unshift(File.expand_path("lib", __dir__))
require "bada"

def free_port(preferred)
  server = TCPServer.new("127.0.0.1", preferred)
  port = server.addr[1]
  server.close
  port
rescue Errno::EADDRINUSE
  server = TCPServer.new("127.0.0.1", 0)
  port = server.addr[1]
  server.close
  port
end

port = (ENV["BADA_PORT"] || ARGV[0] || 9000).to_i
port = free_port(port)
url  = "http://127.0.0.1:#{port}"

sys = Bada::OS::System.boot
sys.hardware.network.port = port
sys.hardware.network.online!
app = Bada::OS::WebConsole.build(sys)

# Open the browser once the server has had a moment to bind.
Thread.new do
  sleep 1.0
  cmd =
    case RbConfig::CONFIG["host_os"]
    when /mswin|mingw|cygwin/ then ["cmd", "/c", "start", "", url]
    when /darwin/             then ["open", url]
    else                           ["xdg-open", url]
    end
  begin
    system(*cmd)
  rescue StandardError
    nil
  end
end

puts "#{Bada::OS::System::RELEASE} — control panel at #{url}"
puts "Close this window (or press Ctrl-C) to shut down."
begin
  Bada::Web::Server.new(app, host: "127.0.0.1", port: port).start
rescue Interrupt
  puts "\n#{Bada::OS::System::RELEASE} stopped."
end
