const { Events, ActivityType } = require('discord.js')
const chalk = require('chalk')
const config = require('../../../config.json')
const { startVoiceXpScheduler } = require('../leveling/xpScheduler')

let started = false

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute: async (client) => {
    console.log(chalk.hex('#FFBBFD').bold(`${client.user.tag} 已上線✅`))

    const channel = client.channels.cache.get(config.channel.system)
    channel?.send('```' + client.user.tag + '已上線✅```')

    if (!started) {
      started = true
      await startVoiceXpScheduler()
    }
  },
}
