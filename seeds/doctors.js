require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

const doctors = [
  { name: 'Dr. Ahmed Raza', specialty: 'Cardiologist', experience: 15, rating: 4.9, fee: 3000, bio: 'Senior interventional cardiologist with expertise in complex cardiac procedures.', available: true, slots: [{ day: 'Monday', time: '10:00 AM', booked: false }, { day: 'Monday', time: '11:00 AM', booked: false }, { day: 'Wednesday', time: '2:00 PM', booked: false }, { day: 'Friday', time: '9:00 AM', booked: false }] },
  { name: 'Dr. Fatima Malik', specialty: 'Cardiologist', experience: 12, rating: 4.8, fee: 2500, bio: 'Specializes in preventive cardiology and heart failure management.', available: true, slots: [{ day: 'Tuesday', time: '10:00 AM', booked: false }, { day: 'Thursday', time: '3:00 PM', booked: false }, { day: 'Saturday', time: '10:00 AM', booked: false }] },
  { name: 'Dr. Imran Siddiqui', specialty: 'Cardiac Surgeon', experience: 20, rating: 4.9, fee: 5000, bio: 'Leading cardiac surgeon with over 2000 successful open heart surgeries.', available: true, slots: [{ day: 'Monday', time: '9:00 AM', booked: false }, { day: 'Wednesday', time: '9:00 AM', booked: false }] },
  { name: 'Dr. Sara Khan', specialty: 'Electrophysiologist', experience: 10, rating: 4.7, fee: 3500, bio: 'Expert in heart rhythm disorders and pacemaker implantation.', available: true, slots: [{ day: 'Tuesday', time: '2:00 PM', booked: false }, { day: 'Thursday', time: '10:00 AM', booked: false }, { day: 'Friday', time: '3:00 PM', booked: false }] },
  { name: 'Dr. Zubair Ahmed', specialty: 'Cardiologist', experience: 8, rating: 4.6, fee: 2000, bio: 'Focuses on echocardiography and non-invasive cardiac imaging.', available: true, slots: [{ day: 'Monday', time: '2:00 PM', booked: false }, { day: 'Wednesday', time: '11:00 AM', booked: false }, { day: 'Saturday', time: '11:00 AM', booked: false }] },
  { name: 'Dr. Nadia Hussain', specialty: 'Cardiologist', experience: 14, rating: 4.8, fee: 2800, bio: 'Women\'s heart health specialist with expertise in pregnancy-related cardiac conditions.', available: true, slots: [{ day: 'Tuesday', time: '9:00 AM', booked: false }, { day: 'Thursday', time: '2:00 PM', booked: false }] },
];

async function seedDoctors() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Doctor.deleteMany({});
    await Doctor.insertMany(doctors);
    console.log(`✅ ${doctors.length} doctors seeded successfully!`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seedDoctors();
