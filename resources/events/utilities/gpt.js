const {Events, Client, EmbedBuilder, Message} = require('discord.js')
const config = require('../../../config.json')
const client = require('../../../main')
const OpenAI = require('openai')

/**
* @param {Client} client
*/

module.exports = {
    name: Events.MessageCreate,
    execute: async (message) => {

        if (message.author.bot||message.author.system)  return
        if (!message.content.startsWith('!gpt'))        return
        if (message.channelId!=config.channel.gpt)      return

        let parts = message.content.split(/ (.+)/)
        if (!parts[1]) return

        let content = parts[1]

        const openAI = new OpenAI({
            apiKey: ''
        })

        const response = await openAI.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "user", 
                    content: content
                }
            ],
          });
          if (response) message.reply(response.choices[0].message.content)
    }
}