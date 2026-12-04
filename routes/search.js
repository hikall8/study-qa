var express = require('express');
var prisma = require('../prisma/client');
var router = express.Router();

router.get('/', function(req, res) {
  res.redirect('/');
});

router.post('/', async function(req, res) {
  var keyword = req.body?.keyword;
  if (typeof keyword !== 'string' || !keyword.trim()) {
    return res.status(400).send('検索キーワードを入力してください。');
  }
  keyword = keyword.trim();

  var questions = await prisma.question.findMany({
    where: {
      OR: [
        { title: { contains: keyword } },
        { content: { contains: keyword } }
      ]
    },
    orderBy: { createdAt: 'desc' }
  });

  res.render('search', { keyword, questions });
});

module.exports = router;
