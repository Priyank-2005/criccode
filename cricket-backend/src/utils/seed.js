const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Team = require('../models/Team');
const Player = require('../models/Player');
const Tournament = require('../models/Tournament');
const Match = require('../models/Match');

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected for seeding'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

async function seed() {
  try {
    console.log('Starting seed process...');
    // Clear existing data
    await Team.deleteMany({});
    await Player.deleteMany({});
    await Tournament.deleteMany({});
    await Match.deleteMany({});

    console.log('Existing data cleared.');

    // --- 1. Create Teams and Players ---
    const teamNames = [
      'Strikers', 'Blazers', 'Titans', 'Warriors', 'Gladiators', 'Thunderbolts'
    ];
    const teams = [];
    const allPlayers = [];

    for (let t = 0; t < teamNames.length; t++) {
      const team = new Team({
        name: teamNames[t],
        coaches: {
          head: `Coach Head ${t + 1}`,
          batting: `Coach Bat ${t + 1}`,
          bowling: `Coach Bowl ${t + 1}`,
          fielding: `Coach Field ${t + 1}`
        }
      });

      await team.save();
      teams.push(team);

      // 16 Players per team
      const players = [];
      for (let p = 1; p <= 16; p++) {
        const player = new Player({
          name: `${teamNames[t]} Player ${p}`,
          team: team._id,
          role: ['Batsman', 'Bowler', 'Allrounder', 'Wicketkeeper'][Math.floor(Math.random() * 4)],
          battingStyle: ['Right-hand', 'Left-hand'][Math.floor(Math.random() * 2)],
          bowlingStyle: ['Right-arm fast', 'Left-arm fast', 'Off-spin', 'Leg-spin'][Math.floor(Math.random() * 4)]
        });
        await player.save();
        players.push(player._id);
        allPlayers.push(player);
      }

      // Save player references in team
      team.players = players;
      await team.save();
    }

    console.log(`Created ${teams.length} teams and ${allPlayers.length} players.`);

    // --- 2. Create Tournament ---
    const tournament = new Tournament({
      name: 'Underdogs Premiere League 2025',
      teams: teams.map(t => t._id),
      startDate: new Date(Date.now() - 5*86400000), // Started 5 days ago
      endDate: new Date(Date.now() + 25*86400000) // Ends in 25 days
    });

    await tournament.save();
    console.log('Tournament created.');

    // --- 3. Generate Matches with Mock Scorecards ---
    const matches = [];
    let matchDate = new Date(tournament.startDate);
    const getRandomPlayerId = (teamIndex) => {
        const teamPlayers = teams[teamIndex].players;
        return teamPlayers[Math.floor(Math.random() * teamPlayers.length)];
    }

    for (let i = 0; i < teams.length; i++) {
      for (let j = i + 1; j < teams.length; j++) {
        
        const isLive = matches.length === 0; // Set FIRST match as Live
        const isUpcoming = matches.length === 1; // Set SECOND match as Upcoming
        const status = isLive ? 'Live' : (isUpcoming ? 'Upcoming' : 'Finished');

        let scorecard = [];
        if (status === 'Finished') {
             // Mock a completed score of 20 overs (120 balls)
             let over = 0;
             let ball = 0;
             for (let k = 0; k < 120; k++) {
                 ball++;
                 if (ball > 6) { over++; ball = 1; }
                 if (over > 19) break;

                 scorecard.push({
                     over,
                     ball,
                     batsman: getRandomPlayerId(i), 
                     bowler: getRandomPlayerId(j),
                     runs: Math.floor(Math.random() * 7),
                     wicket: Math.random() < 0.05 
                 });
             }
        } else if (status === 'Live') {
             // Mock a partial score of 5 overs (30 balls)
             let over = 0;
             let ball = 0;
             for (let k = 0; k < 30; k++) {
                 ball++;
                 if (ball > 6) { over++; ball = 1; }
                 scorecard.push({
                     over,
                     ball,
                     batsman: getRandomPlayerId(i), 
                     bowler: getRandomPlayerId(j),
                     runs: Math.floor(Math.random() * 7),
                     wicket: Math.random() < 0.1 
                 });
             }
        }


        const match = new Match({
          tournament: tournament._id,
          teamA: teams[i]._id,
          teamB: teams[j]._id,
          date: new Date(matchDate.getTime()), 
          venue: `Stadium ${matches.length + 1}`,
          scorecard: scorecard,
          status: status
        });
        await match.save();
        matches.push(match._id);
        
        matchDate.setDate(matchDate.getDate() + 2); // Next match two days later
      }
    }

    console.log(`Scheduled ${matches.length} matches.`);
    console.log('Seeding completed successfully! Run npm run dev to start server.');
    mongoose.connection.close();

  } catch (err) {
    console.error('Seeding error:', err);
    mongoose.connection.close();
    process.exit(1);
  }
}

seed();
