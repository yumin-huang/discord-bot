// const {Events, Client, EmbedBuilder, Message} = require('discord.js')
// const config = require('../../../config.json')
// const client = require('../../../main')

// /**
// * @param {Client} client
// */

// module.exports = {
//     name: Events.MessageUpdate,
//     execute: async (oldMessage, newMessage) => {

//         const msgUser = newMessage.author
//         const msgChannel = newMessage.channel
//         const channel = client.channels.cache.get(config.channel.record)
        
//         channel.send({embeds: [
//             new EmbedBuilder()
//             .setColor(0xEFBC21)
//             .setAuthor({ name: msgUser.username, iconURL: msgUser.avatarURL()})
//             .setDescription(`**${msgUser} 編輯了發送於 ${msgChannel} 的一則訊息**\n${newMessage.url}`)
//             .addFields({name: '舊訊息', value: `${oldMessage}`})
//             .addFields({name: '新訊息', value: `${newMessage}`})
//             .setTimestamp()
//         ]})
//     }
// }