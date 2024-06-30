const {Events, Client, EmbedBuilder, Message} = require('discord.js')
const config = require('../../../config.json')
const client = require('../../../main')

/**
* @param {Client} client
*/

module.exports = {
    name: Events.GuildMemberRemove,
    execute: async (event) => {
        console.log(event)
        const channel = client.channels.cache.get(config.channel.leftServer)
        channel.send({
            embeds: [
                new EmbedBuilder()
                .setColor(0x00DC00)
                .setTitle("成員變更")
                .setDescription(`<@${event.user.id}> 退出了伺服器`)
            ]
        })
    }
}