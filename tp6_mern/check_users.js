const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/taskme')
    .then(async () => {
        console.log('Connected to MongoDB');
        const users = await User.find({}, 'username role'); // Fetch only username and role
        console.log('Users found:', users);
        mongoose.connection.close();
    })
    .catch(err => {
        console.error(err);
        mongoose.connection.close();
    });
