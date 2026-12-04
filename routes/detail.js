var express = require('express');
var createError = require('http-errors');
var prisma = require('../prisma/client');
var categories = require('./categories');
var router = express.Router();

router.get('/:id', async function(req, res, next) {
  var id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || id < 1 || id > 2147483647) {
    return next(createError(404, '質問が見つかりません。'));
  }
/*  
  var question = await prisma.question.findUnique({ where: { id } });
  if (!question) {
    return next(createError(404, '質問が見つかりません。'));
  }

  res.render('detail', { question, categories });
*/
  try {
    const question = await prisma.question.findUnique({
      where: { id },
      include: { answers: true }
    });
    const answer = await prisma.answer.findMany();
    res.render('detail', { question, categories });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching data");
  }  
});

router.post('/:id/edit', async function(req, res, next) {
  var id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || id < 1 || id > 2147483647) {
    return next(createError(404, '質問が見つかりません。'));
  }

  var { title, content, category } = req.body || {};
  if (typeof title !== 'string' || !title.trim() ||
      typeof content !== 'string' || !content.trim() ||
      !categories.includes(category)) {
    return res.status(400).send('タイトル、質問内容、カテゴリを確認してください。');
  }

  try {
    await prisma.question.update({
      where: { id },
      data: {
        title: title.trim(),
        content: content.trim(),
        category
      },
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return next(createError(404, '質問が見つかりません。'));
    }
    return next(error);
  }

  res.redirect(303, '/detail/' + id);
});

router.post('/:id/delete', async function(req, res, next) {
  var id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || id < 1 || id > 2147483647) {
    return next(createError(404, '質問が見つかりません。'));
  }

  try {
    await prisma.question.delete({ where: { id } });
  } catch (error) {
    if (error.code === 'P2025') {
      return next(createError(404, '質問が見つかりません。'));
    }
    return next(error);
  }

  res.redirect(303, '/');
});

router.post('/:id/answer', async function(req, res, next) {
  var id = Number(req.params.id);
  const { content, name } = req.body || {};

  if (
    typeof content !== 'string' || !content.trim() ||
    typeof name !== 'string' || !name.trim()
  ) {
    return res.status(400).send('回答内容と回答者名を入力してください。');
  }

  try {
    await prisma.answer.create({
      data: {
        content: content.trim(),
        name: name.trim(),
        questionId: id
      },
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return next(createError(404, '質問が見つかりません。'));
    }
    return next(error);
  }

  res.redirect(303, '/detail/' + id);
});



module.exports = router;
