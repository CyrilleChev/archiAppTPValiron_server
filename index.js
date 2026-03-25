var express = require('express');
var app = express();

app.use(function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
  next();
});

// --- Q1 / base routes ---
app.get("/", function(req, res) {
  res.send("Hello");
});

// --- Q2 route /test/* ---
app.get('/test/*', function(req, res) {
  var msg = req.url.substr("/test/".length);
  res.json({ "msg": msg });
});

// --- Q3 : counters ---
var counter = 0;

app.get('/cpt/query', function(req, res) {
  res.json({ "value": counter });
});

app.get('/cpt/inc', function(req, res) {
  if (req.query.v === undefined) {
    counter += 1;
    res.json({ "code": 0 });
  } else {
    if (req.query.v.match(/^-?[0-9]+$/)) {
      counter += parseInt(req.query.v);
      res.json({ "code": 0 });
    } else {
      res.json({ "code": -1 });
    }
  }
});

// --- Q4 : liste de messages (+ metadata : pseudo, date) ---
var allMsgs = [
  { pseudo: "Alice", msg: "I just watched Inception again, still mindblowing.", date: "2024-01-10 14:32" },
  { pseudo: "Bob",   msg: "Has anyone seen The Godfather recently?",            date: "2024-01-11 09:15" },
  { pseudo: "Clara", msg: "Interstellar has the best soundtrack ever made.",    date: "2024-01-12 18:44" }
];

// /msg/get/[numero]
app.get('/msg/get/*', function(req, res) {
  var indexStr = req.url.substr("/msg/get/".length);
  if (!indexStr.match(/^[0-9]+$/)) {
    res.json({ "code": 0 });
    return;
  }
  var index = parseInt(indexStr);
  if (index >= allMsgs.length || allMsgs[index] === null) {
    res.json({ "code": 0 });
    return;
  }
  res.json({ "code": 1, "msg": allMsgs[index] });
});

// /msg/getAll
app.get('/msg/getAll', function(req, res) {
  res.json(allMsgs.filter(function(m) { return m !== null; }));
});

// /msg/nber
app.get('/msg/nber', function(req, res) {
  res.json(allMsgs.filter(function(m) { return m !== null; }).length);
});

// /msg/post/*
// Usage : /msg/post/[message]?pseudo=[pseudo]
app.get('/msg/post/*', function(req, res) {
  var msgText = unescape(req.url.substr("/msg/post/".length).split("?")[0]);
  var pseudo  = req.query.pseudo ? unescape(req.query.pseudo) : "Anonymous";
  var date    = new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString();
  allMsgs.push({ pseudo: pseudo, msg: msgText, date: date });
  res.json({ "code": 1, "index": allMsgs.length - 1 });
});

// /msg/del/[numero]
app.get('/msg/del/*', function(req, res) {
  var indexStr = req.url.substr("/msg/del/".length);
  if (!indexStr.match(/^[0-9]+$/)) {
    res.json({ "code": 0 });
    return;
  }
  var index = parseInt(indexStr);
  if (index >= allMsgs.length || allMsgs[index] === null) {
    res.json({ "code": 0 });
    return;
  }
  allMsgs[index] = null;
  res.json({ "code": 1 });
});

app.listen(8080);
console.log("App listening on port 8080...");