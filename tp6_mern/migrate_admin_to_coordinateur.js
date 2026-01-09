const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/taskme')
    .then(async () => {
        console.log('Connected to MongoDB');

        // Update all users with role 'admin' to 'coordinateur'
        const result = await mongoose.connection.db.collection('users').updateMany(
            { role: 'admin' },
            { $set: { role: 'coordinateur' } }
        );

        console.log(`Migration complete: ${result.modifiedCount} users updated from 'admin' to 'coordinateur'`);

        // Verify the update
        const coordinateurs = await mongoose.connection.db.collection('users').find({ role: 'coordinateur' }).toArray();
        console.log(`\nCoordinateurs in database:`);
        coordinateurs.forEach(u => console.log(`  - ${u.username} (${u.role})`));

        mongoose.connection.close();
    })
    .catch(err => {
        console.error('Error:', err);
        mongoose.connection.close();
    });
