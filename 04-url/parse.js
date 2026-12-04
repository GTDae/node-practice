// The URL class splits an address into readable parts. It is the same URL
// class browsers have.
function describeUrl(address) {
  const url = new URL(address);

  return {
    protocol: url.protocol, // "https:"
    host: url.host, // name and port together
    hostname: url.hostname,
    port: url.port, // "" when it is the default for the protocol
    pathname: url.pathname, // the part a server routes on
    search: url.search, // the raw query string, with its "?"
    query: Object.fromEntries(url.searchParams), // the query as an object
    hash: url.hash,
  };
}

// A request in Node only carries the path ("/about?x=1"), not the full
// address, so URL needs a base to parse it against.
function pathOf(requestUrl) {
  return new URL(requestUrl, "http://localhost").pathname;
}

module.exports = { describeUrl, pathOf };
