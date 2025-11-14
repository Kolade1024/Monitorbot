#!/usr/bin/env node
const config = require('../src/config/env');
const { findByUsername, createUser } = require('../src/services/userService');

const username = config.defaultAdmin.username;
const password = config.defaultAdmin.password;

const existing = findByUsername(username);
if (existing) {
  console.log(`Admin user '${username}' already exists (id: ${existing.id}).`);
  process.exit(0);
}

createUser(username, password);
console.log(`Admin user '${username}' created with provided password.`);
