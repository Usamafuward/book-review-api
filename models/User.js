const bcrypt = require('bcryptjs');

class User {
    constructor() {
        this.users = new Map(); // In production, use a real database
    }

    async register(username, password) {
        if (this.users.has(username)) {
            throw new Error('User already exists');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = {
            username,
            password: hashedPassword,
            createdAt: new Date()
        };

        this.users.set(username, user);
        return { username, createdAt: user.createdAt };
    }

    async login(username, password) {
        const user = this.users.get(username);
        if (!user) {
            throw new Error('User not found');
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            throw new Error('Invalid password');
        }

        return { username, createdAt: user.createdAt };
    }

    userExists(username) {
        return this.users.has(username);
    }
}

module.exports = new User();