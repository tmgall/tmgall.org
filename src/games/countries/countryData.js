// The 197 countries used by the game: the 193 UN member states, the two UN
// observer states (Vatican City, Palestine), plus Kosovo and Taiwan.
//
// Each entry: [display name, continent, map feature names, ...accepted aliases]
// `map` lists the Natural Earth (world-atlas) feature names that get filled in
// when the country is guessed. An empty list means the country is too small to
// appear in the 50m map, so it is drawn as a marker from `point` instead.

const AF = 'Africa'
const AS = 'Asia'
const EU = 'Europe'
const NA = 'North America'
const SA = 'South America'
const OC = 'Oceania'

const raw = [
  // Africa
  ['Algeria', AF, ['Algeria']],
  ['Angola', AF, ['Angola']],
  ['Benin', AF, ['Benin']],
  ['Botswana', AF, ['Botswana']],
  ['Burkina Faso', AF, ['Burkina Faso']],
  ['Burundi', AF, ['Burundi']],
  ['Cabo Verde', AF, ['Cabo Verde'], 'Cape Verde'],
  ['Cameroon', AF, ['Cameroon']],
  ['Central African Republic', AF, ['Central African Rep.'], 'CAR'],
  ['Chad', AF, ['Chad']],
  ['Comoros', AF, ['Comoros']],
  ['Republic of the Congo', AF, ['Congo'], 'Congo', 'Republic of Congo', 'Congo-Brazzaville', 'Congo Republic'],
  ['Democratic Republic of the Congo', AF, ['Dem. Rep. Congo'], 'DRC', 'DR Congo', 'Democratic Republic of Congo', 'Congo-Kinshasa', 'Zaire'],
  ['Djibouti', AF, ['Djibouti']],
  ['Egypt', AF, ['Egypt']],
  ['Equatorial Guinea', AF, ['Eq. Guinea']],
  ['Eritrea', AF, ['Eritrea']],
  ['Eswatini', AF, ['eSwatini'], 'Swaziland'],
  ['Ethiopia', AF, ['Ethiopia']],
  ['Gabon', AF, ['Gabon']],
  ['Gambia', AF, ['Gambia'], 'The Gambia'],
  ['Ghana', AF, ['Ghana']],
  ['Guinea', AF, ['Guinea']],
  ['Guinea-Bissau', AF, ['Guinea-Bissau']],
  ["Côte d'Ivoire", AF, ["Côte d'Ivoire"], 'Ivory Coast'],
  ['Kenya', AF, ['Kenya']],
  ['Lesotho', AF, ['Lesotho']],
  ['Liberia', AF, ['Liberia']],
  ['Libya', AF, ['Libya']],
  ['Madagascar', AF, ['Madagascar']],
  ['Malawi', AF, ['Malawi']],
  ['Mali', AF, ['Mali']],
  ['Mauritania', AF, ['Mauritania']],
  ['Mauritius', AF, ['Mauritius']],
  ['Morocco', AF, ['Morocco']],
  ['Mozambique', AF, ['Mozambique']],
  ['Namibia', AF, ['Namibia']],
  ['Niger', AF, ['Niger']],
  ['Nigeria', AF, ['Nigeria']],
  ['Rwanda', AF, ['Rwanda']],
  ['São Tomé and Príncipe', AF, ['São Tomé and Principe'], 'Sao Tome', 'Sao Tome and Principe'],
  ['Senegal', AF, ['Senegal']],
  ['Seychelles', AF, ['Seychelles']],
  ['Sierra Leone', AF, ['Sierra Leone']],
  ['Somalia', AF, ['Somalia', 'Somaliland']],
  ['South Africa', AF, ['South Africa'], 'RSA'],
  ['South Sudan', AF, ['S. Sudan']],
  ['Sudan', AF, ['Sudan']],
  ['Tanzania', AF, ['Tanzania']],
  ['Togo', AF, ['Togo']],
  ['Tunisia', AF, ['Tunisia']],
  ['Uganda', AF, ['Uganda']],
  ['Zambia', AF, ['Zambia']],
  ['Zimbabwe', AF, ['Zimbabwe']],

  // Asia
  ['Afghanistan', AS, ['Afghanistan']],
  ['Armenia', AS, ['Armenia']],
  ['Azerbaijan', AS, ['Azerbaijan']],
  ['Bahrain', AS, ['Bahrain']],
  ['Bangladesh', AS, ['Bangladesh']],
  ['Bhutan', AS, ['Bhutan']],
  ['Brunei', AS, ['Brunei'], 'Brunei Darussalam'],
  ['Cambodia', AS, ['Cambodia'], 'Kampuchea'],
  ['China', AS, ['China'], "People's Republic of China", 'PRC'],
  ['Georgia', AS, ['Georgia']],
  ['India', AS, ['India']],
  ['Indonesia', AS, ['Indonesia']],
  ['Iran', AS, ['Iran'], 'Persia'],
  ['Iraq', AS, ['Iraq']],
  ['Israel', AS, ['Israel']],
  ['Japan', AS, ['Japan']],
  ['Jordan', AS, ['Jordan']],
  ['Kazakhstan', AS, ['Kazakhstan']],
  ['Kuwait', AS, ['Kuwait']],
  ['Kyrgyzstan', AS, ['Kyrgyzstan'], 'Kyrgyz Republic', 'Kirghizia'],
  ['Laos', AS, ['Laos'], 'Lao'],
  ['Lebanon', AS, ['Lebanon']],
  ['Malaysia', AS, ['Malaysia']],
  ['Maldives', AS, ['Maldives']],
  ['Mongolia', AS, ['Mongolia']],
  ['Myanmar', AS, ['Myanmar'], 'Burma'],
  ['Nepal', AS, ['Nepal']],
  ['North Korea', AS, ['North Korea'], 'DPRK'],
  ['Oman', AS, ['Oman']],
  ['Pakistan', AS, ['Pakistan']],
  ['Palestine', AS, ['Palestine'], 'State of Palestine'],
  ['Philippines', AS, ['Philippines']],
  ['Qatar', AS, ['Qatar']],
  ['Saudi Arabia', AS, ['Saudi Arabia'], 'KSA'],
  ['Singapore', AS, ['Singapore']],
  ['South Korea', AS, ['South Korea'], 'Korea', 'ROK', 'Republic of Korea'],
  ['Sri Lanka', AS, ['Sri Lanka'], 'Ceylon'],
  ['Syria', AS, ['Syria']],
  ['Taiwan', AS, ['Taiwan'], 'Republic of China', 'ROC'],
  ['Tajikistan', AS, ['Tajikistan']],
  ['Thailand', AS, ['Thailand'], 'Siam'],
  ['Timor-Leste', AS, ['Timor-Leste'], 'East Timor'],
  ['Turkey', AS, ['Turkey'], 'Türkiye', 'Turkiye'],
  ['Turkmenistan', AS, ['Turkmenistan']],
  ['United Arab Emirates', AS, ['United Arab Emirates'], 'UAE', 'Emirates'],
  ['Uzbekistan', AS, ['Uzbekistan']],
  ['Vietnam', AS, ['Vietnam'], 'Viet Nam'],
  ['Yemen', AS, ['Yemen']],

  // Europe
  ['Albania', EU, ['Albania']],
  ['Andorra', EU, ['Andorra']],
  ['Austria', EU, ['Austria']],
  ['Belarus', EU, ['Belarus'], 'Byelorussia'],
  ['Belgium', EU, ['Belgium']],
  ['Bosnia and Herzegovina', EU, ['Bosnia and Herz.'], 'Bosnia', 'BiH'],
  ['Bulgaria', EU, ['Bulgaria']],
  ['Croatia', EU, ['Croatia']],
  ['Cyprus', EU, ['Cyprus', 'N. Cyprus']],
  ['Czechia', EU, ['Czechia'], 'Czech Republic'],
  ['Denmark', EU, ['Denmark']],
  ['Estonia', EU, ['Estonia']],
  ['Finland', EU, ['Finland', 'Åland']],
  ['France', EU, ['France']],
  ['Germany', EU, ['Germany']],
  ['Greece', EU, ['Greece'], 'Hellas'],
  ['Hungary', EU, ['Hungary']],
  ['Iceland', EU, ['Iceland']],
  ['Ireland', EU, ['Ireland'], 'Eire'],
  ['Italy', EU, ['Italy']],
  ['Kosovo', EU, ['Kosovo']],
  ['Latvia', EU, ['Latvia']],
  ['Liechtenstein', EU, ['Liechtenstein']],
  ['Lithuania', EU, ['Lithuania']],
  ['Luxembourg', EU, ['Luxembourg']],
  ['Malta', EU, ['Malta']],
  ['Moldova', EU, ['Moldova']],
  ['Monaco', EU, ['Monaco']],
  ['Montenegro', EU, ['Montenegro']],
  ['Netherlands', EU, ['Netherlands'], 'Holland', 'The Netherlands'],
  ['North Macedonia', EU, ['Macedonia'], 'Macedonia'],
  ['Norway', EU, ['Norway']],
  ['Poland', EU, ['Poland']],
  ['Portugal', EU, ['Portugal']],
  ['Romania', EU, ['Romania']],
  ['Russia', EU, ['Russia'], 'Russian Federation'],
  ['San Marino', EU, ['San Marino']],
  ['Serbia', EU, ['Serbia']],
  ['Slovakia', EU, ['Slovakia']],
  ['Slovenia', EU, ['Slovenia']],
  ['Spain', EU, ['Spain']],
  ['Sweden', EU, ['Sweden']],
  ['Switzerland', EU, ['Switzerland']],
  ['Ukraine', EU, ['Ukraine']],
  ['United Kingdom', EU, ['United Kingdom'], 'UK', 'Great Britain', 'Britain'],
  ['Vatican City', EU, ['Vatican'], 'Vatican', 'Holy See'],

  // North America
  ['Antigua and Barbuda', NA, ['Antigua and Barb.'], 'Antigua'],
  ['Bahamas', NA, ['Bahamas'], 'The Bahamas'],
  ['Barbados', NA, ['Barbados']],
  ['Belize', NA, ['Belize']],
  ['Canada', NA, ['Canada']],
  ['Costa Rica', NA, ['Costa Rica']],
  ['Cuba', NA, ['Cuba']],
  ['Dominica', NA, ['Dominica']],
  ['Dominican Republic', NA, ['Dominican Rep.'], 'DR'],
  ['El Salvador', NA, ['El Salvador'], 'Salvador'],
  ['Grenada', NA, ['Grenada']],
  ['Guatemala', NA, ['Guatemala']],
  ['Haiti', NA, ['Haiti']],
  ['Honduras', NA, ['Honduras']],
  ['Jamaica', NA, ['Jamaica']],
  ['Mexico', NA, ['Mexico']],
  ['Nicaragua', NA, ['Nicaragua']],
  ['Panama', NA, ['Panama']],
  ['Saint Kitts and Nevis', NA, ['St. Kitts and Nevis'], 'St Kitts', 'Saint Kitts', 'St Christopher and Nevis'],
  ['Saint Lucia', NA, ['Saint Lucia']],
  ['Saint Vincent and the Grenadines', NA, ['St. Vin. and Gren.'], 'Saint Vincent', 'St Vincent'],
  ['Trinidad and Tobago', NA, ['Trinidad and Tobago'], 'Trinidad'],
  ['United States', NA, ['United States of America'], 'USA', 'US', 'United States of America', 'America'],

  // South America
  ['Argentina', SA, ['Argentina']],
  ['Bolivia', SA, ['Bolivia']],
  ['Brazil', SA, ['Brazil'], 'Brasil'],
  ['Chile', SA, ['Chile']],
  ['Colombia', SA, ['Colombia']],
  ['Ecuador', SA, ['Ecuador']],
  ['Guyana', SA, ['Guyana']],
  ['Paraguay', SA, ['Paraguay']],
  ['Peru', SA, ['Peru']],
  ['Suriname', SA, ['Suriname'], 'Surinam'],
  ['Uruguay', SA, ['Uruguay']],
  ['Venezuela', SA, ['Venezuela']],

  // Oceania
  ['Australia', OC, ['Australia']],
  ['Fiji', OC, ['Fiji']],
  ['Kiribati', OC, ['Kiribati']],
  ['Marshall Islands', OC, ['Marshall Is.'], 'Marshalls'],
  ['Micronesia', OC, ['Micronesia'], 'Federated States of Micronesia', 'FSM'],
  ['Nauru', OC, ['Nauru']],
  ['New Zealand', OC, ['New Zealand'], 'Aotearoa', 'NZ'],
  ['Palau', OC, ['Palau']],
  ['Papua New Guinea', OC, ['Papua New Guinea'], 'PNG'],
  ['Samoa', OC, ['Samoa'], 'Western Samoa'],
  ['Solomon Islands', OC, ['Solomon Is.'], 'Solomons'],
  ['Tonga', OC, ['Tonga']],
  ['Tuvalu', OC, [], 'Ellice Islands'],
  ['Vanuatu', OC, ['Vanuatu']],
]

// Countries missing from the 50m map get a fixed marker location [lon, lat].
const manualPoints = {
  Tuvalu: [179.2, -8.5],
}

export const CONTINENTS = [AF, AS, EU, NA, SA, OC]

export const normalizeAnswer = (value) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\bsaint\b/g, 'st')
    .replace(/\bst\./g, 'st')
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]/g, '')

export const countries = raw.map(([name, continent, map, ...aliases]) => ({
  id: name,
  name,
  continent,
  map,
  point: manualPoints[name] ?? null,
  answers: [...new Set([name, ...aliases].map(normalizeAnswer))],
}))

// Normalized answer -> country id. Built once so lookups on every keystroke are O(1).
export const answerIndex = new Map()
countries.forEach((country) => {
  country.answers.forEach((answer) => {
    if (answerIndex.has(answer)) {
      throw new Error(`Duplicate answer "${answer}" for ${country.name} and ${answerIndex.get(answer)}`)
    }
    answerIndex.set(answer, country.id)
  })
})

// Map feature name -> country id, for colouring features.
export const featureToCountry = new Map()
countries.forEach((country) => {
  country.map.forEach((featureName) => featureToCountry.set(featureName, country.id))
})
