require('dotenv').config({ path: require('path').join(__dirname, '../.env'), quiet: true });
var { PrismaClient } = require('@prisma/client');

module.exports = new PrismaClient();
