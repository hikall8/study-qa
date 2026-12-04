var express = require('express');
var prisma = require('../prisma/client');
var categories = require('./categories');
var router = express.Router();

/* GET home page. */
router.get('/', async function(req, res) {
  var questions = await prisma.question.findMany({
    orderBy: { createdAt: 'desc' }
  });

  res.render('index', { title: '授業質問・解決Q&Aサイト', questions, categories });
});

router.post('/', async function(req, res) {
  var { title, content, name, category } = req.body || {};

  if (typeof title !== 'string' || !title.trim() ||
      typeof content !== 'string' || !content.trim() ||
      typeof name !== 'string' || !name.trim() ||
      !categories.includes(category)) {
    return res.status(400).send('タイトル、質問内容、投稿者名、カテゴリを入力してください。');
  }

  await prisma.question.create({
    data: {
      title: title.trim(),
      content: content.trim(),
      name: name.trim(),
      category
    }
  });

  res.redirect(303, '/');
});

module.exports = router;
