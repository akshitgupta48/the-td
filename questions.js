// Game data (questions, dares, prizes)
const T=[[
["Have you ever accidentally sent a sext to the wrong person?",["Yes, and I still blush about it 🙈","Never, I double-check everything 😇","Close call once, thank you autocorrect 😅"]],
["Who would you like to sext right now?",["You, obviously 😏","Someone in this room 👀","Let me think… it's a long list 😈"]],
["Who in your contact list would you most want us to have a threesome with?",["Skip, you're all the company I need 💋","Someone you'd never guess 🤭","Only if you pick first 😉"]],
["What's your favorite body part of mine?",["Your smile 😊","Your hands 🔥","Somewhere I'll show you later 😈"]],
["What's your biggest roleplay fantasy?",["Strangers meeting at a hotel bar 🍸","The boss and the intern 💼","A secret I'm saving for later 🎭"]],
["Who was the first person you had a crush on?",["A classmate, very innocent 🌹","A film star 🎬","Someone I'm still embarrassed about 🙈"]],
["Where's the most romantic place you would love to share a private moment?",["A candlelit rooftop 🕯️","A beach at midnight 🌊","A hotel suite with a view 🌃"]],
["Have you ever had a sex dream about me?",["Yes, and it was vivid 🥵","Not yet, but I'm open to it 😉","A gentleman never tells 😇"]],
["What's the weirdest thing anyone has ever said to you during sex?",["Something random about groceries 😂","A compliment I'll never forget 💋","Too wild to repeat out loud 🙊"]]
],[
["What's the weirdest thing you've ever said to anyone during sex?",["A name I shouldn't have used 😬","Something that made us both laugh 😂","Nothing, I'm quiet and focused 😏"]],
["Would you like to make a sex tape with me?",["Only if it never leaves this room 🎥","Absolutely not, but I'd love the memory 💭","Lights, camera… action 😈"]],
["Would you rather do a pole dance or a striptease?",["Pole dance, I want the show 💃","Striptease, slow and deliberate 🔥","Both, if you're the audience 😉"]],
["What part of my body would you like to lick right now?",["Not telling, you'll have to guess 🤭","Somewhere ticklish 😆","Somewhere that makes you gasp 😈"]],
["How many one-night stands have you had?",["None, I'm a romantic 🌹","A few, they were fun 😏","Lost count, honestly 🙈"]],
["Have you ever put a sexy selfie on social media?",["Yes, then deleted it 😅","Never, I'm private 🔒","Only to close friends 🤫"]],
["What's your biggest turn-on when you think about me?",["Your voice 🎙️","Your confidence 🔥","The way you look at me 👀"]],
["If I gave you whipped cream right now, what would you do with it?",["Dessert for two 🍰","Draw something on you ✍️","Let you find out 😈"]],
["What's the dirtiest thing you'd like me to do to you?",["Whisper something filthy 🤫","Take control for a night 🖤","Surprise me 😉"]],
["Do you think my best friend is hot?",["Objectively, yes 😬","Nobody compares to you 💋","I'm taking the fifth 🙊"]],
["How soon after meeting someone have you slept with them for the first time?",["The same night 😏","After a few dates 🌹","I need real feelings first 💞"]],
["Have you ever broken a bed during sex?",["Almost, it creaked a lot 😂","No, but I'd like to 😈","Mind your business 🙈"]],
["Would you rather only sext for the rest of your life, or only have phone sex?",["Sexting, I love the words ✍️","Phone sex, I love the voice 🎙️","Neither, I want the real thing 🔥"]],
["What common turn-off really turns you on?",["Bad jokes 😂","Messy hair 💇","Being a little bit bossy 😏"]],
["When did you first realize you were attracted to me?",["The moment we met ✨","After a certain look 👀","Later than I'd admit 🙈"]],
["Have you ever faked an orgasm?",["Yes, once 😬","Never 😇","That's confidential 🤐"]],
["Have you ever faked an orgasm... with me?",["Never, you're too good 😏","Let's not go there 🙊","Only for dramatic effect 🎭"]],
["Have you ever slept with a co-worker?",["Yes, awkward Mondays 😅","No, I keep it professional 💼","Next question please 🙈"]],
["Would you want a threesome with me and my best friend?",["Not a chance, you're enough 💋","Interesting thought… 🤔","Only in my imagination 😈"]],
["Would you want a threesome with me and your best friend?",["Never, too complicated 😅","It crossed my mind 👀","Depends who's invited 😉"]],
["What's the craziest thing you've done in a sex dream?",["Flew somewhere very strange ✈️","Something I can't repeat 🙊","You were involved 🥵"]],
["Have you ever been turned on at work? What happened, and what did you do about it?",["Yes, I escaped to the restroom 🚪","A look across the room, that's all 👀","I texted someone 📱"]],
["Have you ever been to a sex club? Would you like to?",["Yes, once 😈","Never, but curious 👀","No thanks, I like it private 🔒"]],
["When was the last time I turned you on?",["Today 🔥","This week, easily 😏","Right now 🥵"]]
],[
["Is there a sex toy you'd like to try on me?",["Something playful and gentle 🎀","A surprise from the drawer 😈","Let's shop together 🛍️"]],
["Have you ever injured yourself during sex?",["A pulled muscle, very sexy 😂","Never, I stretch 🧘","A bruise or two 🙈"]],
["Have you ever had sex in a public place?",["Yes, thrilling 😈","Never, too risky 😇","Almost, then got interrupted 😅"]],
["When was the last time you touched yourself? What were you thinking about?",["Recently, thinking of you 🥵","I'll leave that to your imagination 🤫","Not telling 🙊"]],
["Would you rather be dominant or submissive?",["Dominant, I like control 🖤","Submissive, I like surrender 🌹","A bit of both 😉"]],
["Have you ever fallen asleep during sex?",["Once, very embarrassing 😴","Never, I have stamina 🔥","Maybe just a nap after 💤"]],
["Have you ever been to a strip club?",["Yes, for a night out 🍸","Never 😇","A friend dragged me 😅"]],
["Has anyone ever walked in on you during sex?",["Yes, humiliating 🙈","Never, I lock doors 🔒","Almost, very close 😬"]],
["Would you rather only use your tongue or only use your fingers?",["Tongue, definitely 👅","Fingers, precisely ✋","Neither, I'd use everything 😈"]],
["What's your favorite thing about my body?",["Your eyes 👀","Your curves 🔥","The way you move 💃"]],
["Would you rather only have morning sex for the rest of your life, or never have morning sex again?",["Morning only, wake-up fun ☀️","Never mornings, I'm a night owl 🌙","Mornings are for coffee ☕"]],
["What was your first sexual fantasy?",["A teacher at school 📚","Someone from a film 🎬","Something silly, I'll laugh 😂"]],
["Have you ever tried swinging or partner swapping? Would you like to?",["Never, not for me 🙅","Curious, but nervous 🤭","Only with you 💋"]],
["Which celebrity would you like to see me make out with?",["Nobody, you're mine 😈","Someone devastatingly handsome 🎬","You pick, it's your fantasy 😉"]],
["Would you like to watch me make out with my best friend?",["Never 🙅","It's a fun thought… 😏","Only in a dream 💭"]],
["Would you like to watch me make out with your best friend?",["Not at all 🙅","Maybe for a second 👀","Let's keep it just us 💋"]],
["How would you describe my sexual personality?",["Passionate and playful 🔥","Gentle and generous 🌹","Dangerous in the best way 😈"]],
["What's your favorite memory of us having sex? Is there anything that could have made it even better?",["Our first time together 🌹","A spontaneous moment ⚡","Candles and slow music 🕯️"]],
["What's the sexiest gift I could give you?",["Something silky 🎀","A weekend away 🏨","A very long massage 💆"]],
["What's the sexiest gift you'd like to give me?",["A night I'll never forget 🌙","Lingerie, for both of us 😈","A letter full of promises 💌"]],
["Have you ever kept a relationship secret?",["Yes, it was thrilling 🤫","No, I'm an open book 📖","Only for a little while 🙈"]],
["What's your most romantic memory of me?",["A slow dance 💃","A quiet dinner 🕯️","A moment I can't forget 💞"]],
["Have you ever experimented with people of different genders?",["Yes, curious years 🌈","No, not my path 😇","I'll share when we're alone 🤫"]]
]];
const WHISPER="I'll whisper it to you 🤫";

const DARES=[
"Whisper something you adore about your partner right into their ear.",
"Hold your partner's gaze for 60 seconds without looking away or laughing.",
"Give your partner a slow kiss on the neck or collarbone.",
"Feed your partner something sweet while keeping eye contact.",
"Give a 1-minute shoulder or hand massage, slow and deliberate.",
"Share a slow dance with no music, just closeness and breath.",
"Tell your partner five things you find irresistible about them.",
"Trace a secret message on your partner's back and let them guess.",
"Blindfold your partner and kiss them somewhere unexpected (they set the limits).",
"Sit your partner on your lap and give them your sultriest compliment.",
"Describe your perfect romantic evening together in a low, slow voice.",
"Kiss your partner like it's the last scene of a movie.",
"Let your partner choose one dare for you (within your comfort zone).",
"Give your partner a lingering kiss on the hand, wrist, then lips.",
"Whisper your boldest romantic confession and watch their reaction."
];

const PRIZES=[
{c:10,e:"💋",n:"1 minute of deep kissing",time:60,s:"Sixty seconds of deep, unhurried kissing. Starting now…"},
{c:20,e:"💆",n:"Deep tissue massage",time:0,s:"One deep tissue massage, claimed and well deserved."},
{c:30,e:"😉",n:"A lovely mouth work",time:0,s:"A very special reward. Enjoy at your own pace and comfort."},
{c:100,e:"🌙",n:"A steamy whole night together",time:0,s:"The grand prize: a whole night with your partner. Make it unforgettable."}
];
module.exports={T,WHISPER,DARES,PRIZES};
