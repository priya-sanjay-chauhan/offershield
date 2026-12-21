const dns = require("dns").promises;

// true = domain has a mail server, false = it clearly doesn't,
// null = we couldn't tell (network error / timeout), so we don't penalise the sender
async function domainHasMailServer(domain, timeoutMs = 3000) {
  if (!domain) return null;

  const lookup = dns
    .resolveMx(domain)
    .then((records) => records.length > 0)
    .catch((err) =>
      ["ENOTFOUND", "ENODATA"].includes(err.code) ? false : null,
    );

  const timeout = new Promise((resolve) => {
    setTimeout(() => resolve(null), timeoutMs).unref();
  });

  return Promise.race([lookup, timeout]);
}

module.exports = { domainHasMailServer };
