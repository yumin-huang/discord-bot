const {ApplicationCommandOptionType} = require('discord.js')
const client = require('../../../main')

module.exports = {
    name: '',
    description: '',
    delete: true,
    options: [
        {
            name: '',
            description: "",
            type: ApplicationCommandOptionType.String,
            required: true
        }
    ],
    devs_only: false,
	execute: async (interaction) => {

	}
}