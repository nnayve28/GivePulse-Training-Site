# build_site.R — builds the USD GivePulse training tutorial pages.
#
# Usage (from this folder):
#   Rscript build_site.R
# or in RStudio: setwd() to this folder, then source("build_site.R")
#
# Reads  content/pages.json  and writes one .html file per tutorial next to index.html.
# Edit tutorial text in content/pages.json, then re-run this script.
#   [[Manage]]            -> a GivePulse button name
#   [Some text](page.html) -> a link
#
# Hand-written pages (not generated here): index.html, verify-impacts.html, canvas.html.
# The tutorial list used by the home page and search lives in catalog.js. When you add a
# page to pages.json, add a matching entry (same id and file name) to CATALOG in catalog.js.
#
# Needs one package: install.packages("jsonlite")

library(jsonlite)

`%||%` <- function(a, b) if (is.null(a)) b else a

# ---------- text helpers ----------

# [[Button]] and [text](link) shorthand -> HTML
md <- function(s) {
  if (is.null(s)) return("")
  s <- gsub("\\[\\[(.+?)\\]\\]", '<span class="ui">\\1</span>', s, perl = TRUE)
  s <- gsub("\\[([^\\]]+)\\]\\(([^)]+)\\)", '<a href="\\2">\\1</a>', s, perl = TRUE)
  s
}

# Escape text placed in the <title> and <meta> tags
esc_attr <- function(s) {
  s <- gsub("&", "&amp;", s, fixed = TRUE)
  s <- gsub("<", "&lt;", s, fixed = TRUE)
  s <- gsub(">", "&gt;", s, fixed = TRUE)
  s <- gsub('"', "&quot;", s, fixed = TRUE)
  gsub("'", "&#x27;", s, fixed = TRUE)
}

cat0 <- function(...) paste0(..., collapse = "")

# ---------- page header (same on every tutorial) ----------

head_html <- function(title, search) {
  paste0('<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>', esc_attr(title), ' · USD GivePulse Training</title>
<meta name="claude:search" content="', esc_attr(search), '">
<link rel="preconnect" href="https://cdn.jsdelivr.net">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource-variable/bricolage-grotesque@5/index.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/atkinson-hyperlegible@5/400.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/atkinson-hyperlegible@5/700.css">
<link rel="stylesheet" href="site.css">
</head>
<body>

<header class="topbar">
  <div class="topbar-inner">
    <a class="site-name" href="index.html">GivePulse Training <span>USD Mulvaney Center</span></a>
    <div class="search">
      <label for="q" class="sr">Search USD GivePulse training</label>
      <input id="q" type="search" placeholder="Search training, e.g. timesheet" autocomplete="off" aria-controls="results">
      <ul id="results" class="results" role="listbox" hidden></ul>
    </div>
    <div class="viewing" id="viewing"></div>
  </div>
</header>
')
}

# ---------- content blocks ----------

tab_n <- 0  # numbers tab sets so their ids are unique within a page

render_block <- function(b) {
  type <- b$type
  if (type == "p")    return(paste0("<p>", md(b$text), "</p>"))
  if (type == "hint") return(paste0('<p class="hint">', md(b$text), "</p>"))
  if (type == "h3")   return(paste0('<h3 style="margin-top:1.5rem">', md(b$text), "</h3>"))

  if (type == "glance") {
    rows <- cat0(vapply(b$rows, function(r)
      paste0('<li><span class="want">', md(r$want), '</span><span>', md(r$how), '</span></li>'), ""))
    return(paste0('<ul class="glance">', rows, "</ul>"))
  }

  if (type == "steps") {
    items <- cat0(vapply(b$steps, function(s) {
      shot <- if (nzchar(s$screenshot %||% "")) paste0('<div class="shot">Screenshot: ', s$screenshot, "</div>") else ""
      paste0("<li><h3>", md(s$title), "</h3><p>", md(s$text), "</p>", shot, "</li>")
    }, ""))
    return(paste0('<ol class="steps">', items, "</ol>"))
  }

  if (type == "note") {
    cls <- c(tip = "note", warn = "note warn", stop = "note stop", todo = "note todo")[[b$style]]
    body <- if (nzchar(b$text %||% "")) paste0("<p>", md(b$text), "</p>") else ""
    return(paste0('<div class="', cls, '"><b>', md(b$title), "</b>", body, "</div>"))
  }

  if (type == "table") {
    th <- cat0(vapply(b$headers, function(h) paste0("<th>", md(h), "</th>"), ""))
    tr <- cat0(vapply(b$rows, function(r)
      paste0("<tr>", cat0(vapply(r, function(c) paste0("<td>", md(c), "</td>"), "")), "</tr>"), ""))
    return(paste0('<div class="scroll"><table class="tbl"><thead><tr>', th,
                  "</tr></thead><tbody>", tr, "</tbody></table></div>"))
  }

  if (type == "list") {
    items <- cat0(vapply(b$items, function(i)
      paste0("<li><b>", md(i$title), "</b> ", md(i$text), "</li>"), ""))
    return(paste0('<ol class="mistakes">', items, "</ol>"))
  }

  if (type == "statuses") {
    cards <- cat0(vapply(b$items, function(i)
      paste0('<div class="status s-', i$color, '"><b>', md(i$title), "</b><span>", md(i$text), "</span></div>"), ""))
    return(paste0('<div class="statuses">', cards, "</div>"))
  }

  if (type == "tabs") {
    tab_n <<- tab_n + 1
    n <- tab_n
    btns <- character(0); panels <- character(0)
    for (i in seq_along(b$tabs)) {
      t <- b$tabs[[i]]; k <- i - 1; first <- i == 1
      role <- if (!is.null(t$role)) paste0(' data-role="', t$role, '"') else ""
      btns <- c(btns, paste0('<button role="tab" id="t', n, "-", k, '" aria-controls="p', n, "-", k,
                             '" aria-selected="', tolower(first), '"', if (first) "" else ' tabindex="-1"',
                             role, ">", t$label, "</button>"))
      inner <- paste(vapply(t$blocks, render_block, ""), collapse = "\n")
      panels <- c(panels, paste0('<div class="panel" role="tabpanel" id="p', n, "-", k,
                                 '" aria-labelledby="t', n, "-", k, '"', if (first) "" else " hidden",
                                 ">", inner, "</div>"))
    }
    return(paste0('<div class="tabs" role="tablist" aria-label="Options">', cat0(btns), "</div>", cat0(panels)))
  }

  stop("Unknown block type: ", type)
}

# ---------- one page ----------

render_page <- function(pg) {
  tab_n <<- 0
  out <- head_html(pg$title, pg$search)

  toc <- cat0(vapply(pg$sections, function(s)
    paste0('<li><a href="#', s$id, '">', s$title, "</a></li>"), ""))
  toc <- paste0(toc, '<li><a href="#related">Related tutorials</a></li>')
  out <- c(out, paste0('<div class="wrap">\n  <nav class="toc" aria-label="On this page"><p>On this page</p><ol>',
                       toc, "</ol></nav>\n  <main>"))
  out <- c(out, paste0('<p class="crumb"><a href="index.html">Home</a> / ', pg$crumb, "</p>"))
  out <- c(out, paste0("<h1>", pg$title, '</h1>\n<p class="lede">', md(pg$lede), "</p>"))
  facts <- cat0(vapply(pg$facts, function(f) paste0("<span><b>", f$label, ":</b> ", md(f$value), "</span>"), ""))
  out <- c(out, paste0('<div class="facts">', facts, "</div>"))
  out <- c(out, '<aside class="prog-note" id="prog-note" aria-live="polite" hidden></aside>')

  for (t in pg$todo) {
    out <- c(out, render_block(list(type = "note", style = "todo", title = "USD rule to confirm.", text = t)))
  }

  if (length(pg$path) > 0) {
    np <- length(pg$path)
    crumbs <- cat0(vapply(seq_len(np), function(i)
      paste0('<li><span class="btnlike', if (i == np) " final" else "", '">', pg$path[[i]], "</span></li>"), ""))
    out <- c(out, paste0('<div class="path"><p class="path-label">Start here</p><ol>', crumbs, "</ol></div>"))
  }

  for (s in pg$sections) {
    inner <- paste(vapply(s$blocks, render_block, ""), collapse = "\n")
    out <- c(out, paste0('<section id="', s$id, '">\n<h2>', s$title, "</h2>\n", inner, "\n</section>"))
  }

  out <- c(out, paste0('<section id="related"><h2>Related tutorials</h2><ul class="related" id="related-list"></ul>',
                       "<footer>Questions? Contact the USD GivePulse support team (add office hours and email here).</footer></section>"))
  rel <- paste0("'", unlist(pg$related), "'", collapse = ",")
  out <- c(out, paste0("  </main>\n</div>\n\n<script src=\"catalog.js\"></script>\n<script>\n  initTutorial('",
                       pg$id, "', [", rel, "]);\n</script>\n</body>\n</html>\n"))
  paste(out, collapse = "\n")
}

# ---------- build everything ----------

build_site <- function(content = "content/pages.json", out_dir = ".") {
  site <- read_json(content, simplifyVector = FALSE)
  for (pg in site$pages) {
    path <- file.path(out_dir, pg$file)
    writeLines(render_page(pg), path, sep = "", useBytes = TRUE)
    message("wrote ", pg$file)
  }
  invisible(length(site$pages))
}

build_site()
