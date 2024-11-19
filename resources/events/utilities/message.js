const {Events, Client, EmbedBuilder, Message} = require('discord.js')
const config = require('../../../config.json')
const client = require('../../../main')

/**
* @param {Client} client
*/

module.exports = {
    name: Events.MessageCreate,
    execute: async (msg) => {
        if (msg.content.startsWith('!msg')) {
            // for (let i=0;i<=9;i++) {
            // setTimeout(() => {
            //     const channel = client.channels.cache.get('')
            //     channel.send(`@everyone R6`)
            // }, 500)
            // }
        }
    }
}