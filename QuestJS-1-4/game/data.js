"use strict"

// Shared case state keeps each ending tied to visible player choices.
game.story = {
  act: 1,
  phase: "OPENING",
  holmesTrust: 50,
  adlerRespect: 0,
  kingFavor: 50,
  cluesFound: 0,
  clues: [],
  photoLocationKnown: false,
  suspicion: 0,
  rocketThrown: false,
  rocketThrownEarly: false,
  warnedAdler: false,
  fightInterference: false,
  missedSignal: false,
  weddingMissed: false,
  mistakes: [],
  counterSurveillanceTriggered: false,
  counterSurveillanceResolved: false,
  counterSurveillanceOutcome: false,
  counterSurveillanceReason: false,
  ireneSuspicious: false,
  ireneAlerted: false,
  adlerEscaped: false,
  adlerReleased: false,
  adlerCaptured: false,
  adlerTotalVictory: false,
  photographRecovered: false,
  kingRewarded: false,
  policeArrested: false,
  policeCleared: false,
  burglaryStarted: false,
  burglarySearches: 0,
  burglaryComplete: false,
  perfectExecution: false,
  letterDiscovered: false,
  holmesSupportUsed: false,
  adlerSupportUsed: false,
  adlerTrustEarned: false,
  adlerConfidenceShared: false,
  holmesBriefingProvided: false,
  mewsSearched: false,
  endingSequenceComplete: false,
  operationState: "UNPLANNED",
  objective: "Speak with Holmes and examine the mysterious note.",
  noteExamined: false,
  visitorArrived: false,
  kingRevealed: false,
  caseAccepted: false,
  planExplained: false,
  planAccepted: false,
}

game.storyTime = 0
// Minutes from Day 1 at 7:00 PM; each event is processed once when time reaches it.
game.timeline = [
  {id:"king_arrives", time:45, triggered:false},
  {id:"morning_begins", time:780, triggered:false},
  {id:"norton_arrives", time:990, triggered:false},
  {id:"norton_reaches_church", time:1005, triggered:false},
  {id:"wedding_passes", time:1020, triggered:false},
  {id:"irene_leaves", time:1320, triggered:false},
  {id:"irene_returns", time:1440, triggered:false},
  {id:"fire_scene", time:1445, triggered:false},
  {id:"signal_deadline", time:1455, triggered:false},
  {id:"adler_escapes", time:1475, triggered:false},
]

game.observed = false
game.followedNorton = false
game.followedIrene = false
game.weddingWitnessed = false
game.story.enteredRoom = false
game.fireStarted = false
game.ending = false

function moveStoryNpc(npc, destination, direction) {
  npc.moveChar(new Exit(destination, {origin:w[npc.loc], dir:direction || "teleport"}))
}

createItem("me", PLAYER(), {
  loc:"Bakerstreet",
  synonyms:['me','myself','watson','doctor'],
  examine:"You are Dr. Watson, recently returned to Baker Street.",
})

createRoom("Bakerstreet", {
  alias:"Baker Street",
  desc:`
  The rooms are brilliantly lit. Beside the fire stand Holmes's armchair,
  the spirit case and the gasogene. Books and papers lie where they have
  been abandoned during previous investigations. Through the blind you can
  imagine the dark silhouette of Holmes pacing swiftly and eagerly, his
  head sunk upon his chest and his hands clasped behind him, hot upon the
  scent of some new problem.
  `,
  north:new Exit("SerpentineAvenue"), east:new Exit("TheTemple"),
  scenery:[
    {alias:"fire", examine:"The fire burns low. Holmes prefers a room that encourages thought, not comfort."},
    {alias:"bookshelves", examine:"A Continental Gazetteer and Holmes' formidable index occupy pride of place."},
  ],
  bg:"assets/images/bakerstreet.jpg"
})
createRoom("SerpentineAvenue", {
  alias:"Serpentine Avenue",
  desc:"A quiet avenue fronts Briony Lodge. A busy mews runs along one wall, and every passer-by knows Irene Adler's name.",
  south:new Exit("Bakerstreet"), east:new Exit("BrionyLodge"), north:new Exit("TheMews"),
  scenery:[
    {alias:"street lamps", examine:"The lamps are being lit. Their glow will make a good distraction later."},
    {alias:"garden wall", examine:"The wall separates the lodge from the mews. A coach-house roof almost reaches a side window."},
  ],
})
createRoom("BrionyLodge", {
  alias:"Briony Lodge",
  desc:`
  Briony Lodge is a bijou villa with a garden at the back, but built out
  in front right up to the road. The large sitting-room occupies the right
  side of the house and its long windows reach almost to the floor. The
  place appears entirely respectable, yet somewhere inside lies a
  photograph worth more to a king than a province.
  `,
  west:new Exit("SerpentineAvenue"),
  scenery:[
    {alias:"bell-pull", examine:"The bell-pull hangs beside a sliding panel. The recess above it is just large enough for a cabinet photograph."},
    {alias:"sitting-room windows", examine:`
    The long windows stretch almost to the floor and are fitted with those
    preposterous English window fasteners which, in Holmes's opinion, a
    child could open.
    `},
    {alias:"coach-house", examine:`
    Behind the house there is little of interest save that the passage
    window could be reached from the top of the coach-house. Holmes examined
    it closely and did not fail to notice the fact.
    `},
  ],
})
createRoom("TheMews", {
  alias:"The Mews",
  desc:`
  The mews is alive with rubbing-down brushes, harness leather and stable
  gossip. Ostlers move among the horse-boxes while cabmen exchange news
  faster than any newspaper. A man who wins their confidence may learn
  every habit of every resident on the avenue.
  `,
  south:new Exit("SerpentineAvenue"),
  scenery:[
    {alias:"horses", examine:"Fine animals, restless before the evening drive."},
    {alias:"harness", examine:"Several sets are warm from use. One carriage has been prepared in unusual haste."},
    {alias:"mews gate", examine:"It opens onto the avenue and gives a clear view of Briony Lodge."},
  ],
})
createRoom("StMonicasChurch", {
  alias:"St. Monica's Church",
  desc:"St. Monica's is empty except for a surpliced clergyman and hurried footsteps near the altar.",
  west:new Exit("TheTemple"),
  scenery:[
    {alias:"altar", examine:"A wedding can be performed here quickly, provided a witness is found."},
    {alias:"vestry", examine:"The vestry door stands ajar. Someone has been searching for a marriage licence."},
    {alias:"church bell", examine:"It has not yet sounded noon."},
  ],
})
createRoom("TheTemple", {
  alias:"The Temple",
  desc:"The Temple's chambers are busy with clerks and legal business. Godfrey Norton's chambers are somewhere within the maze.",
  west:new Exit("Bakerstreet"), south:new Exit("StMonicasChurch"),
  scenery:[
    {alias:"law books", examine:"Cases on marriage, privacy and defamation crowd the shelves."},
    {alias:"brass plates", examine:"Norton, G. is engraved on one of them."},
    {alias:"courtyard", examine:"A convenient shortcut toward the church."},
  ],
})
createRoom("Offstage", {
  alias:"Offstage",
  desc:"There is nothing here.",
})

createItem("holmes", NPC(false), {
  loc:"Bakerstreet", alias:"Sherlock Holmes", properName:true,
  examine:"Holmes stands before the fire, looking you over in his singular introspective fashion.",
  talkto:function() {
    if (!game.story.noteExamined) {
      msg("Holmes turns toward the pink-tinted note. \"Read it aloud, Watson.\"")
    }
    else if (!game.story.visitorArrived) {
      msg("Holmes glances toward the stairs. \"He is due at a quarter to eight. Sit down and give us your best attention.\"")
    }
    else if (!game.story.caseAccepted) {
      msg("Holmes closes his eyes. \"You may say before this gentleman anything which you may say to me.\"")
    }
    else if (!game.story.planExplained && game.story.holmesTrust < 25) {
      msg("Holmes's expression hardens. \"I cannot entrust you with the details until you show that I may rely on you.\"")
    }
    else if (!game.story.planExplained && getCaseMinutes() < 1020) {
      msg("Holmes glances at his watch. \"We shall discuss the evening's operation after Norton's hurried errand and the wedding.\"")
    }
    else if (!game.story.planExplained) {
      game.story.planExplained = true
      const briefing = game.story.holmesTrust >= 75
        ? "My confidence in you permits one further confidence: the cabinet frame in the sitting-room marks the hiding place. "
        : ""
      if (game.story.holmesTrust >= 75) {
        game.story.holmesBriefingProvided = true
        recordClue("holmes_briefing")
      }
      msg("Holmes has changed into a groom. \"" + briefing + "At seven, I shall enter Briony Lodge in disguise. You are to station yourself close to that open window. When I raise my hand, you will throw into the room what I give you to throw, and will, at the same time, raise the cry of fire. Do you accept the plan?\"")
    }
    else {
      msg(game.story.planAccepted
        ? "Holmes folds his hands. \"We must be at Briony Lodge by seven. Wait near the sitting-room window and throw the rocket only on my signal.\""
        : "Holmes watches you. \"You may accept or refuse my smoke-rocket plan.\"")
    }
    spend(2)
    return world.SUCCESS
  },
  canTalk:true,
  askOptions:[
    {name:"case", regex:/^case$/i, msg:"\"It is a capital mistake to theorize before one has data. Insensibly one begins to twist facts to suit theories, instead of theories to suit facts.\""},
    {name:"deduction", regex:/^deduction$/i, msg:"\"You see, but you do not observe. Your left shoe is scored by the mud you scraped away, and iodoform tells me you are in practice again.\""},
    {name:"letter", regex:/^letter$/i, test:function() { return game.story.noteExamined }, msg:"\"The paper was made in Bohemia. And the man who wrote the note is a German. It only remains, therefore, to discover what is wanted by this German who writes upon Bohemian paper and prefers wearing a mask to showing his face.\""},
    {name:"king", regex:/^king$/i, test:function() { return game.story.kingRevealed }, msg:"\"Your Majesty had not spoken before I knew whom I addressed. Wilhelm Gottsreich Sigismond von Ormstein, hereditary King of Bohemia.\""},
    {name:"photograph", regex:/^photograph$/i, test:function() { return game.story.caseAccepted }, msg:function() { return game.story.photoLocationKnown ? "\"The photograph's hiding place is known. It is in a recess behind a sliding panel just above the right bell-pull. A rare victory for preparation.\"" : "\"It is cabinet size, Watson. Too large for easy concealment about a woman's dress. It must be in Miss Adler's own house.\"" }},
    {name:"plan", regex:/^plan$/i, test:function() { return game.story.caseAccepted && getCaseMinutes() >= 1020 && game.story.holmesTrust >= 25 }, script:function() { game.story.planExplained = true; spend(2) }, msg:"\"At seven, I shall enter Briony Lodge in disguise. Wait by the sitting-room window and throw the smoke-rocket only when I raise my hand.\""},
  ],
  tellOptions:[
    {name:"deduction", regex:/^deduction$/i, test:function() { return game.story.noteExamined }, msg:"Holmes nods. \"A Continental deduction: Bohemian paper, a German sentence, and a visitor who conceals his face.\""},
    {name:"observed schedule", regex:/^observed schedule$/i, test:function() { return game.observed }, msg:"Holmes nods. \"Miss Adler drives at five and returns at seven. Observation gives us the hour; deduction gives us the place.\""},
    {name:"wedding", regex:/^wedding$/i, test:function() { return game.weddingWitnessed }, msg:"\"Norton is now her husband. That changes the photograph from a weapon into insurance.\""},
  ],
  deduce:function(item) {
    const deductions = {
      pink_note:"Bohemian paper, German phrasing, and a visitor who prefers a mask. Our client is wealthy and frightened.",
      boot_marks:"London mud, a careless servant, and a medical man who has recently been out in vile weather.",
      mews_gossip:"Irene drives at five and returns at seven. Norton visits once or twice each day.",
      wedding_token:"Norton and Adler married at noon. Their sudden alliance may be a shield against royal pressure.",
      cabinet_frame:"A cabinet photograph cannot be carried discreetly. It must be hidden where Irene can reach it instantly.",
    }
    if (!deductions[item.name]) return "Holmes turns the object over. \"Interesting, but not yet a lead.\""
    const newClue = recordClue(item.name === "wedding_token" ? "wedding" : item.name)
    if (newClue) game.deductions = (game.deductions || 0) + 1
    if (item.name === "cabinet_frame") game.story.photoLocationKnown = true
    if (newClue) {
      supportHolmes(5)
      return "Holmes deduces: " + deductions[item.name]
    }
    return "Holmes confirms his earlier deduction: " + deductions[item.name]
  },
  movingMsg:function(exit) { msg("Holmes strides " + exit.dir + ", hands clasped behind him.") },
})

createItem("irene", NPC(true), {
  loc:"Offstage", alias:"Irene Adler", properName:true, hidden:true,
  examine:"Irene Adler has the face of the most beautiful of women and the mind of the most resolute of men.",
  talkto:function() {
    if (player.loc !== "BrionyLodge") return failedmsg("Irene is not here.")
    if (game.observed && game.story.adlerRespect < 20 && !game.story.adlerTrustEarned) {
      game.story.adlerTrustEarned = true
      supportAdler(10)
      recordClue("adler_confidence")
      msg("Irene recognizes your discretion. \"At least one person here knows how to observe without trespassing.\"")
    }
    else if (game.story.adlerRespect >= 20) {
      msg("Irene speaks with a guarded warmth. \"You have shown me more consideration than the King or Holmes.\"")
    }
    else {
      addSuspicion(1)
      msg("Irene smiles without warmth. \"You are a friend of Mr. Holmes, I presume?\"")
    }
    spend(5)
    return world.SUCCESS
  },
  askOptions:[
    {name:"schedule", regex:/^schedule$/i, msg:"Irene's eyes sharpen. \"A woman may drive when she pleases, Doctor.\"", script:function() { addSuspicion(1); spend(5) }},
    {name:"norton", regex:/^norton$/i, msg:"\"Mr. Norton is a gentleman and my counsel.\" Her hand closes over a small key.", script:function() { if (game.weddingWitnessed && !game.story.adlerConfidenceShared) { game.story.adlerConfidenceShared = true; supportAdler(5); recordClue("adler_confidence") }; spend(5) }},
    {name:"photograph", regex:/^photograph$/i, test:function() { return game.story.adlerRespect >= 10 }, msg:"Irene's expression softens. \"The photograph is a safeguard, Doctor, not a weapon. I will not let the King decide my life.\""},
  ],
  reactions:[
    {
      name:"irene_suspicious",
      test:function() { return game.story.suspicion >= 3 },
      script:function() {
        game.story.ireneSuspicious = true
        msg("Irene studies you closely. \"Baker Street is watching me, then.\"")
      },
    },
    {
      name:"irene_alerted",
      test:function() { return game.story.suspicion >= 15 && game.story.caseAccepted },
      script:function() {
        game.story.ireneAlerted = true
        msg("Irene quietly checks the side entrance and changes the servants' routine.")
        if (game.story.phase === "FIRE_OPERATION" || game.story.phase === "BURGLARY") {
          triggerCounterSurveillance("suspicion")
        }
      },
    },
  ],
})
createItem("king", NPC(false), {
  loc:"Offstage", alias:"King of Bohemia", properName:true, hidden:true,
  examine:`
  The visitor is a giant of a man, with the chest and limbs of a Hercules.
  Heavy astrakhan bands decorate his coat, while a deep blue cloak lined
  with flame-coloured silk falls from his shoulders. The impression is one
  of barbaric wealth, immense power and barely controlled agitation.
  `,
  talkto:function() {
    if (!game.story.visitorArrived || player.loc !== "Bakerstreet") return failedmsg("The masked visitor has not arrived at Baker Street.")
    game.kingMet = true
    game.story.visitorArrived = true
    game.story.objective = "Ask the King about Irene Adler and accept the case."
    msg("The masked visitor tears off his disguise. \"I am the King. Why should I attempt to conceal it?\"")
    spend(2)
    return world.SUCCESS
  },
  askOptions:[
    {name:"identity", regex:/^identity$/i, msg:"\"Wilhelm Gottsreich Sigismond von Ormstein, Grand Duke of Cassel-Felstein, and hereditary King of Bohemia.\"", script:function() { spend(5) }},
    {name:"adler", regex:/^(adler|irene)$/i, script:function() { game.story.kingRevealed = true; if (recordClue("king_revelation")) supportKing(5); game.story.objective = "Accept the mission or decline it by speaking to Holmes."; spend(5) }, msg:"The King explains: \"Some five years ago, I made the acquaintance of Irene Adler. She threatens to send them the photograph. And she will do it. A shadow of a doubt as to my conduct would bring the matter to an end.\""},
    {name:"photograph", regex:/^(photograph|photo)$/i, msg:"\"It is a cabinet photograph. We have tried to buy it, steal it, and search for it. She will not sell.\"", script:function() { spend(5) }},
    {name:"mission", regex:/^mission$/i, script:function() { game.story.kingFavor += 5; spend(5) }, msg:"\"Recover the photograph before Monday. Your Majesty shall pay anything.\""},
    {name:"money", regex:/^money$/i, msg:"The King produces a chamois bag. \"There are three hundred pounds in gold and seven hundred in notes.\"", script:function() { spend(5) }},
    {
      script:function(params) {
        const topic = ((params && params.text ? params.text : "") + " " + (params && params.text2 ? params.text2 : "")).toLowerCase()
        if (/adler|irene|photograph|photo/.test(topic)) {
          game.story.kingRevealed = true
          if (recordClue("king_revelation")) supportKing(5)
          game.story.objective = "Accept the mission or decline it by speaking to Holmes."
          spend(5)
          msg("The King explains: \"Some five years ago, I made the acquaintance of Irene Adler. She possesses a photograph that could ruin my approaching marriage.\"")
          return
        }
        msg("The King studies you in silence. Ask him about Adler, the photograph, the mission, or his identity.")
      }
    },
  ],
})
createItem("godfrey", NPC(false), {
  loc:"Offstage", alias:"Godfrey Norton", properName:true, hidden:true,
  examine:"A dark, handsome lawyer with an aquiline nose and the air of a man always late.",
  talkto:function() {
    if (game.followedNorton) {
      msg("Norton grips your hand. \"You witnessed the wedding; you understand why we must leave.\"")
    }
    else {
      msg("Norton glances at his watch. \"I have no time to spare.\"")
    }
    return world.SUCCESS
  },
})
createItem("ostler", NPC(false), {
  loc:"TheMews", alias:"ostler",
  talkto:function() {
    recordClue("mews_gossip")
    w.mews_gossip.hidden = false
    msg("The ostler accepts a coin. According to the Serpentine Mews, Miss Adler is 'the daintiest thing under a bonnet on this planet.' She lives quietly, sings at concerts, drives out at five and returns sharp at seven for dinner. The lawyer calls daily.")
    spend(10)
    return world.SUCCESS
  }
})
createItem("clergyman", NPC(false), {loc:"StMonicasChurch", alias:"clergyman", talkto:"The clergyman sighs. \"A marriage licence had some informality. We still require a witness.\""})
createItem("cabman", NPC(false), {loc:"SerpentineAvenue", alias:"cabman", talkto:"The cabman grins. \"A half-sovereign gets a man to the church in twenty minutes.\""})

createItem("pink_note", TAKEABLE(), {
  loc:"Bakerstreet", alias:"pink-tinted note",
  examine:function() {
    if (!game.story.noteExamined) {
      game.story.noteExamined = true
      recordClue("pink_note")
      game.story.objective = "Ask Holmes about the letter, then wait for the masked visitor."
      spend(2)
      return "You read: 'There will call upon you to-night, at a quarter to eight o'clock, a gentleman who desires to consult you upon a matter of the very deepest moment.' The paper bears 'Egria' and a German maker's mark. Holmes says, 'It is in a German-speaking country—in Bohemia.'"
    }
    return "Bohemian paper carries a German maker's mark. The visitor is due at a quarter to eight."
  },
})

createItem("boot_marks", TAKEABLE(), {
  loc:"Bakerstreet", alias:"boot-mark sketch",
  examine:function() {
    recordClue("boot_marks")
    return "The mud tracks match a physician's tread. Holmes recognizes the marks as evidence of Watson's recent return to practice."
  },
})
createItem("mews_gossip", TAKEABLE(), {
  loc:"TheMews", alias:"ostler's ledger", hidden:true,
  examine:function() {
    recordClue("mews_gossip")
    return "The ledger confirms Irene's daily drive, her seven o'clock return, and Norton's regular visits."
  },
})
createItem("wedding_token", TAKEABLE(), {
  loc:"StMonicasChurch", alias:"wedding token", hidden:true,
  examine:function() {
    recordClue("wedding")
    return "A ribbon from the hurried ceremony bears both Irene and Norton's initials. Their marriage changes the King's claim on the photograph."
  },
})
createItem("cabinet_frame", TAKEABLE(), {
  loc:"BrionyLodge", alias:"cabinet frame",
  examine:function() {
    recordClue("cabinet_frame")
    return "The frame's dusty outline shows it was moved from the recess above the bell-pull. A cabinet photograph would fit there exactly."
  },
})
createItem("irene_letter", TAKEABLE(), {
  loc:"BrionyLodge", alias:"letter", synonyms:["Irene's letter", "Irene letter"], hidden:true,
  examine:function() {
    game.story.letterDiscovered = true
    game.story.adlerReleased = true
    recordClue("adler_letter")
    return `
      The note is addressed to Holmes:

      "My dear Mr. Sherlock Holmes:

      You really did it very well. You took me in completely.

      I had been warned against you months ago. I had
      been told that if the King employed an agent it
      would certainly be you.

      As to the photograph, your client may rest in peace.
      I love and am loved by a better man than he.

      I leave a photograph which he might care to possess.

      Very truly yours,
      Irene Norton, née Adler."
      `
  },
})

new Cmd('AcceptCase', {
  regex:/^(?:accept|take) (?:the )?(?:case|mission)$/,
  script:function() {
    if (!game.story.kingRevealed) return failedmsg("Ask the King about Adler and the photograph before accepting the mission.")
    if (getCaseMinutes() >= 1445) return failedmsg("The evening operation has already passed.")
    game.story.caseAccepted = true
    game.story.kingFavor += 10
    supportHolmes(10)
    game.story.act = 2
    game.story.phase = getCaseMinutes() >= 1020 ? "PLANNING" : "MORNING_INVESTIGATION"
    advanceToStoryTime(780)
    game.story.objective = "Investigate the mews. Norton is expected later in the morning. Observe Briony Lodge and be ready to follow him when he appears."
    msg("Holmes accepts the commission. 'Call at three o'clock if you need me; we begin now.' The case advances to Day " + getCaseDay() + " at " + formatCaseTime() + ".")
    completeAct1Objective()
    return world.SUCCESS
  },
})

new Cmd('AcceptPlan', {
  regex:/^(?:accept|take|follow) (?:holmes'?s |the )?(?:plan|instructions)$/,
  script:function() {
    if (!game.story.caseAccepted) return failedmsg("You cannot accept an operation that has not been arranged.")
    if (!game.story.planExplained) return failedmsg("Ask Holmes about his plan before deciding.")
    if (game.story.phase !== "PLANNING") return failedmsg("Holmes will discuss the evening plan after the wedding.")
    if (getCaseMinutes() < 1020) return failedmsg("Holmes will not begin the evening plan before the wedding.")
    if (getCaseMinutes() + 10 >= 1455) return failedmsg("There is not enough time left to prepare for Holmes's signal.")
    if (game.story.operationState === "MISSED" || game.story.operationState === "RESOLVED") return failedmsg("The operation can no longer be changed.")
    if (game.story.operationState === "PREPARATION" || game.story.operationState === "WAITING_FOR_SIGNAL" || game.story.operationState === "SIGNAL_GIVEN") return failedmsg("You have already accepted Holmes's plan.")
    game.story.planAccepted = true
    game.story.phase = "PLANNING"
    game.story.operationState = "PREPARATION"
    supportHolmes(10)
    game.story.objective = "Wait near the sitting-room window at Briony Lodge and obey Holmes's signal."
    spend(10)
    msg("You accept Holmes's plan. 'Then remain near the sitting-room window,' he says. 'I will give the signal.'")
    return world.SUCCESS
  },
})

new Cmd('RefusePlan', {
  regex:/^(?:refuse|reject|ignore) (?:holmes'?s |the )?(?:plan|instructions)$/,
  script:function() {
    if (!game.story.caseAccepted) return failedmsg("There is no plan to refuse yet.")
    if (!game.story.planExplained) return failedmsg("Ask Holmes about his plan before deciding.")
    if (game.story.phase !== "PLANNING") return failedmsg("Holmes will discuss the evening plan after the wedding.")
    if (game.story.operationState === "MISSED" || game.story.operationState === "RESOLVED") return failedmsg("The operation can no longer be changed.")
    game.story.planAccepted = false
    game.story.phase = "PLANNING"
    game.story.operationState = "REFUSED"
    supportHolmes(-10)
    addSuspicion(10)
    game.story.objective = "Improvise near Briony Lodge without Holmes's smoke-rocket plan."
    spend(5)
    msg("You refuse the deception. Holmes is disappointed, but agrees to let you improvise.")
    return world.SUCCESS
  },
})

new Cmd('SupportHolmes', {
  regex:/^(?:support|side with) holmes$/,
  script:function() {
    if (game.story.holmesSupportUsed) return failedmsg("You have already made your support for Holmes clear.")
    game.story.holmesSupportUsed = true
    supportHolmes(10)
    msg("You stand firmly behind Holmes's methods.")
    spend(2)
    return world.SUCCESS
  },
})

new Cmd('SupportAdler', {
  regex:/^(?:defend|support|side with) (?:irene )?adler$/,
  script:function() {
    if (game.story.adlerSupportUsed) return failedmsg("You have already made your sympathy for Irene clear.")
    game.story.adlerSupportUsed = true
    supportAdler(10)
    msg("You suggest that Irene Adler may deserve more mercy than the King grants her.")
    spend(2)
    return world.SUCCESS
  },
})

new Cmd('WarnAdler', {
  regex:/^warn (?:irene )?adler$/,
  script:function() {
    if (!game.story.caseAccepted || !game.story.planExplained) return failedmsg("You must first learn what Holmes intends to do.")
    if (game.story.operationState === "SIGNAL_GIVEN" || game.story.operationState === "RESOLVED") return failedmsg("The operation has already reached its decisive moment.")
    if (!game.observed && !game.followedIrene) return failedmsg("You have not learned enough to warn Irene credibly.")
    if (game.story.adlerRespect < 10) return failedmsg("Your loyalty to Holmes has not yet brought you to the point of warning Irene.")
    game.story.warnedAdler = true
    supportAdler(20)
    supportHolmes(-15)
    addSuspicion(15)
    game.story.objective = "Irene knows about Holmes's plan. Decide how to proceed."
    msg("You send Irene a discreet warning. The smoke-rocket plan may no longer work.")
    spend(5)
    return world.SUCCESS
  },
})

new Cmd('DeclineCase', {
  regex:/^(?:decline|refuse) (?:the )?(?:case|mission)$/,
  script:function() {
    if (!game.story.kingRevealed) return failedmsg("You do not yet know enough to refuse the mission.")
    game.story.caseAccepted = false
    game.story.act = 1
    game.story.phase = "OPENING"
    game.story.kingFavor -= 20
    supportHolmes(-15)
    game.story.objective = "The case remains unresolved. Speak to Holmes to reconsider."
    msg("The timeline settles into an alternate route: Watson declines active interference, Holmes expresses disappointment, and nothing further is arranged.")
    return world.SUCCESS
  },
})

new Cmd('StoryObjective', {
  regex:/^(?:objective|current objective|what now|what should i do)(?:\?)?$/,
  script:function() {
    msg("CURRENT OBJECTIVE: " + game.story.objective)
    return world.SUCCESS_NO_TURNSCRIPTS
  },
})
new Cmd('WaitStoryTime', {
  regex:/^wait(?:\s+for)?\s+(\d+)(?:\s+minutes?)?$/i,
  objects:[{special:"number"}],
  script:function(objects) {
    const minutes = objects[0]
    if (minutes < 1) return failedmsg("Wait for at least one minute.")
    spend(minutes)
    msg("You wait for " + minutes + " minute" + (minutes === 1 ? "" : "s") + ". It is now " + formatCaseTime() + ".")
    return world.SUCCESS
  },
})
new Cmd('WaitUntilTime', {
  regex:/^wait until (.+)$/i,
  objects:[{special:"text"}],
  script:function(objects) {
    const match = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i.exec(objects[0])
    if (!match) return failedmsg("Specify a time such as WAIT UNTIL 7:00 PM.")
    const hour = parseInt(match[1], 10)
    const minute = parseInt(match[2] || "0", 10)
    if (hour < 1 || hour > 12 || minute > 59) return failedmsg("That is not a valid clock time.")
    const minutes = minutesUntilClockTime(hour, minute, match[3])
    if (!minutes) {
      msg("It is already " + formatCaseTime() + ".")
      return world.SUCCESS_NO_TURNSCRIPTS
    }
    spend(minutes)
    msg("You wait until " + formatCaseTime() + ".")
    return world.SUCCESS
  },
})
new Cmd('Wait', {
  regex:/^wait$/i,
  score:11,
  script:function() {
    spend(5)
    msg("You wait for five minutes. It is now " + formatCaseTime() + ".")
    return world.SUCCESS
  },
})
new Cmd('ShowHolmes', {
  regex:/^(?:show|give) (.+) to holmes$/,
  objects:[{scope:parser.isHeld}],
  script:function(objects) { const item = objects[0][0]; msg("You present " + item.alias + " to Holmes."); msg(w.holmes.deduce(item)); spend(2); return world.SUCCESS },
})
new Cmd('InvestigateMews', {
  regex:/^(?:investigate|search) (?:the )?mews$/,
  script:function() {
    if (!game.story.caseAccepted || getCaseMinutes() < 780) return failedmsg("The mews investigation begins with the King's commission on Day 2.")
    if (player.loc !== "TheMews") return failedmsg("Go to the Serpentine Mews to investigate.")
    game.story.mewsSearched = true
    w.mews_gossip.hidden = false
    recordClue("mews_gossip")
    msg("You question the ostlers and inspect their ledger. Irene's five o'clock drive, seven o'clock return, and Norton's daily visits are all recorded.")
    spend(10)
    return world.SUCCESS
  },
})
new Cmd('GatherClues', {
  regex:/^(?:gather|review|list) clues$/,
  script:function() {
    const clues = game.story.clues.length ? game.story.clues.join(", ") : "none yet"
    msg("CLUES (" + game.story.cluesFound + "): " + clues + ". Search the mews, observe Briony Lodge, inspect evidence, and show it to Holmes.")
    return world.SUCCESS_NO_TURNSCRIPTS
  },
})
new Cmd('ObserveIrene', {
  regex:/^(?:observe|watch) (?:irene|adler|the lodge|briony lodge)$/,
  script:function() {
    if (player.loc !== "SerpentineAvenue" && player.loc !== "TheMews") return failedmsg("You need a discreet vantage near Briony Lodge.")
    game.observed = true
    recordClue("observed_schedule")
    addSuspicion(-1)
    spend(10)
    game.story.act = getCaseMinutes() >= 1020 ? 3 : 2
    msg("You observe rather than intrude: " + getCasePeriod() + " at " + formatCaseTime() + "; Irene leaves at five, returns at seven, and keeps the sitting-room close at hand.")
    return world.SUCCESS
  },
})
new Cmd('FollowNorton', {
  regex:/^follow norton$/,
  script:function() {
    const now = getCaseMinutes()
    if (!game.story.caseAccepted || now < 990) return failedmsg("Norton has not yet begun his hurried errand.")
    if (game.followedNorton) return failedmsg("You have already followed Norton.")
    if (player.loc !== "TheTemple" && player.loc !== "BrionyLodge" && player.loc !== "SerpentineAvenue") return failedmsg("You need to be near Norton's chambers or Briony Lodge to follow him.")
    if (now > 1035) {
      game.followedNorton = true
      game.story.weddingMissed = true
      recordMistake("wedding_missed")
      addSuspicion(10)
      msg("You arrive after the wedding. Norton and Irene are already married.")
      spend(20)
      game.story.objective = "The wedding has passed. Return to Holmes for the evening plan."
      return world.SUCCESS
    }
    if (now > 1000) {
      game.followedNorton = true
      game.story.weddingMissed = true
      recordMistake("wedding_missed")
      moveStoryNpc(w.godfrey, "StMonicasChurch")
      player.loc = "StMonicasChurch"
      addSuspicion(5)
      spend(20)
      game.story.objective = "You arrived too late to witness the wedding. Return to Holmes."
      msg("You follow Norton to St. Monica's, but arrive too late to serve as witness.")
      return world.SUCCESS
    }

    game.followedNorton = true
    game.weddingWitnessed = true
    recordClue("wedding")
    supportHolmes(10)
    spend(20)
    moveStoryNpc(w.godfrey, "StMonicasChurch", "south")
    player.loc = "StMonicasChurch"
    game.story.phase = "PLANNING"
    game.story.objective = "You witnessed the sudden wedding. Return to Holmes and accept or refuse the smoke-rocket plan."
    msg("At " + formatCaseTime() + ", you follow Norton to St. Monica's and arrive just in time to serve as witness.")
    return world.SUCCESS
  },
})
new Cmd('FollowIrene', {
  regex:/^follow irene$/,
  script:function() {
    if (!game.observed || player.loc !== "SerpentineAvenue" && player.loc !== "TheMews") return failedmsg("You have not established Irene's route or found a discreet vantage.")
    game.followedIrene = true
    game.story.missedSignal = true
    recordMistake("followed_irene")
    addSuspicion(10)
    spend(5)
    msg("You follow Irene too closely. She notices the interest and changes her plans.")
    return world.SUCCESS
  },
})
new Cmd('InterfereFight', {
  regex:/^(?:join|interfere in|attack in) (?:the )?(?:fight|struggle)$/,
  script:function() {
    if (player.loc !== "SerpentineAvenue") return failedmsg("There is no staged fight here.")
    if (game.story.operationState !== "WAITING_FOR_SIGNAL" && game.story.operationState !== "SIGNAL_GIVEN") return failedmsg("The operation is not underway.")
    game.story.fightInterference = true
    recordMistake("fight_interference")
    addSuspicion(15)
    supportHolmes(-10)
    msg("You charge into Holmes's staged struggle. The crowd panics and a genuine police presence follows.")
    spend(5)
    return world.SUCCESS
  },
})

createItem("photograph", TAKEABLE(), {
  loc:"BrionyLodge",
  alias:"cabinet photograph",
  examine:"The compromising photograph of the King and Irene Adler.",
  hidden:true,
})

new Cmd('SignalHolmes', {
  regex:/^signal holmes$/,
  script:function() {
    if (player.loc !== "SerpentineAvenue") return failedmsg("Holmes cannot see you from here.")
    if (!game.story.planAccepted) return failedmsg("You have no accepted operation to execute.")
    if (game.story.operationState !== "WAITING_FOR_SIGNAL") return failedmsg("Holmes is not ready to give the signal.")

    game.story.operationState = "SIGNAL_GIVEN"
    msg("Holmes raises his hand. Now is the moment for the smoke-rocket.")
    spend(1)
    return world.SUCCESS
  },
})

new Cmd('StartFire', {
  regex:/^(?:start|raise|throw) (?:a )?(?:smoke )?rocket$/,
  script:function() {
    if (player.loc !== "SerpentineAvenue") return failedmsg("The smoke-rocket must be thrown beside Briony Lodge.")
    if (game.fireStarted) return failedmsg("The fire has already been raised.")
    if (!game.story.planAccepted) return failedmsg("You have no accepted operation to execute.")
    if (game.story.operationState === "WAITING_FOR_SIGNAL") {
      game.story.rocketThrownEarly = true
      game.story.rocketThrown = true
      game.fireStarted = true
      recordMistake("rocket_thrown_early")
      addSuspicion(25)
      triggerCounterSurveillance("early_rocket")
      spend(2)
      return world.SUCCESS
    }
    if (game.story.operationState !== "SIGNAL_GIVEN") return failedmsg("The operation has not begun, or Holmes's signal is no longer available.")

    game.fireStarted = true
    game.story.rocketThrown = true

    if (game.story.suspicion >= 50) {
      triggerCounterSurveillance("suspicion")
      spend(2)
      return world.SUCCESS
    }

    game.story.operationState = "RESOLVED"
    const outcome = determineFireSceneOutcome()

    if (outcome === "ADLER_ESCAPES") {
      game.story.adlerEscaped = true
      game.story.adlerReleased = true
      w.irene_letter.hidden = false
      moveStoryNpc(w.irene, "Offstage")
      game.story.phase = "RESOLUTION"
      game.story.objective = "Find Irene's letter and decide what to tell the King."
      msg("Irene has escaped. Watson's warning has given her time to leave a letter for Holmes.")
    }
    else if (outcome === "BURGLARY_ROUTE") {
      game.story.missedSignal = true
      startBurglaryRoute("Holmes is alone at the lost signal.")
    }
    else if (outcome === "POLICE_ROUTE") {
      startPoliceSequence()
    }
    else {
      game.story.photoLocationKnown = true
      game.story.holmesTrust = Math.min(100, game.story.holmesTrust + 15)
      recordClue("fire_response")
      w.photograph.hidden = false
      game.story.perfectExecution = game.story.mistakes.length === 0 && !game.story.weddingMissed && game.story.suspicion < 25
      game.story.phase = "RESOLUTION"
      game.story.objective = "Decide whether to recover the photograph or let Irene go."
      msg(`
    Thick clouds of smoke curl through the room and out at the open window.
    The cry of "Fire!" is instantly taken up by the crowd outside. Servants,
    ostlers, gentlemen and maidservants join in the uproar. In the midst of
    the confusion Irene Adler responds exactly as Holmes predicted. For one
    brief instant her self-control gives way to instinct, and her hand moves
    toward the recess above the bell-pull.
    `)
      game.ending = "photo_revealed"
    }
    spend(2)
    return world.SUCCESS
  },
})

new Cmd('TakePhotograph', {
  regex:/^(?:recover|retrieve|take|get) (?:the )?(?:cabinet )?(?:photograph|photo)$/,
  score:100,
  script:function() {
    if (player.loc !== "BrionyLodge") return failedmsg("The photograph is inside Briony Lodge.")
    if (!game.story.photoLocationKnown || w.photograph.hidden) return failedmsg("You have not revealed the photograph's hiding place.")
    if (game.story.photographRecovered) return failedmsg("You already have the photograph.")
    w.photograph.moveToFrom(player, player)
    game.story.photoLocationKnown = true
    game.story.photographRecovered = true
    if (game.story.phase === "BURGLARY") game.story.burglaryComplete = true
    game.ending = "success"
    game.story.phase = "RESOLUTION"
    supportHolmes(10)
    game.story.objective = "Take the photograph to the King, or let Irene leave with her freedom."
    msg("You recover the cabinet photograph before Irene can flee.")
    spend(2)
    return world.SUCCESS
  },
})

new Cmd('StartBurglary', {
  regex:/^(?:begin|start) (?:the )?(?:burglary|stealth search)$/,
  script:function() {
    if (game.story.phase !== "BURGLARY" || game.story.operationState !== "BURGLARY_SEARCH") return failedmsg("There is no burglary plan to carry out.")
    if (player.loc !== "BrionyLodge") return failedmsg("Go inside Briony Lodge before beginning the search.")
    if (game.story.burglaryStarted) return failedmsg("You have already begun searching the lodge.")
    game.story.burglaryStarted = true
    game.story.objective = "Search Briony Lodge quietly for the cabinet photograph."
    msg("You slip into the lodge while Holmes keeps watch. Every sound from the street makes you pause.")
    spend(5)
    return world.SUCCESS
  },
})

new Cmd('SearchLodge', {
  regex:/^(?:search|inspect) (?:the )?(?:lodge|house|sitting room|sitting-room)$/,
  score:100,
  script:function() {
    if (!game.story.burglaryStarted || game.story.phase !== "BURGLARY") return failedmsg("You need an active stealth search inside Briony Lodge.")
    if (player.loc !== "BrionyLodge") return failedmsg("The search must be made inside Briony Lodge.")
    if (game.story.burglaryComplete) return failedmsg("You have completed your search of the lodge.")

    game.story.burglarySearches += 1
    if (game.story.burglarySearches === 1) {
      recordClue("burglary_layout")
      if (game.story.holmesTrust < 75) addSuspicion(8)
      msg(game.story.holmesTrust >= 75
        ? "Holmes's careful briefing helps you avoid the obvious traps. You find the sitting-room recess without disturbing the servants."
        : "You search the sitting-room and learn its layout, but the unfamiliar house makes enough noise to draw attention.")
    }
    else if (game.story.burglarySearches === 2) {
      game.story.photoLocationKnown = true
      w.photograph.hidden = false
      recordClue("cabinet_frame")
      msg("The frame's dusty outline leads you to the recess above the bell-pull. The cabinet photograph is there.")
    }
    else {
      game.story.burglaryComplete = true
      game.story.photoLocationKnown = true
      game.story.operationState = "RESOLVED"
      w.photograph.hidden = false
      recordClue("burglary_search")
      game.story.objective = "Recover the photograph and decide whether to return it."
      msg("You recover the photograph and leave the room as you found it. Holmes signals that the way out is clear.")
    }

    spend(15)
    return world.SUCCESS
  },
})

new Cmd('HideFromIrene', {
  regex:/^(?:hide|evade) (?:from )?(?:irene|adler|her watchers)$/,
  script:function() {
    if (game.story.phase !== "COUNTER_SURVEILLANCE") return failedmsg("Irene's watchers are not closing in.")
    if (game.story.counterSurveillanceResolved) return failedmsg("The counter-surveillance encounter is already resolved.")
    game.story.counterSurveillanceResolved = true
    if (game.story.holmesTrust >= 50 && game.story.cluesFound >= 3 && game.story.suspicion < 75) {
      game.story.counterSurveillanceOutcome = "EVADED"
      addSuspicion(-15)
      moveStoryNpc(w.irene, "Offstage")
      startBurglaryRoute("You evade Irene's watchers.")
      msg("Holmes uses your evidence to lead the watchers away. You reach the lodge unseen.")
    }
    else {
      game.story.counterSurveillanceOutcome = "ADLER_ESCAPED"
      game.story.adlerEscaped = true
      game.story.adlerReleased = true
      game.story.adlerTotalVictory = game.story.suspicion >= 75
      game.story.operationState = "RESOLVED"
      game.story.phase = "RESOLUTION"
      w.irene_letter.hidden = false
      moveStoryNpc(w.irene, "Offstage")
      game.story.objective = "Find Irene's letter and decide what to tell the King."
      msg("The watchers recognize you. Irene escapes with the photograph, leaving Holmes only a letter.")
    }
    spend(5)
    return world.SUCCESS
  },
})

new Cmd('AppealToIrene', {
  regex:/^(?:appeal to|reason with|speak to) (?:irene|adler)$/,
  script:function() {
    if (game.story.phase !== "COUNTER_SURVEILLANCE") return failedmsg("Irene is not confronting you.")
    if (game.story.adlerRespect < 20) return failedmsg("Irene has no reason to trust an appeal from you.")
    if (game.story.counterSurveillanceResolved) return failedmsg("The encounter is already resolved.")
    game.story.counterSurveillanceResolved = true
    game.story.counterSurveillanceOutcome = "ADLER_ESCAPED"
    game.story.adlerEscaped = true
    game.story.adlerReleased = true
    game.story.operationState = "RESOLVED"
    game.story.phase = "RESOLUTION"
    w.irene_letter.hidden = false
    moveStoryNpc(w.irene, "Offstage")
    game.story.objective = "Read Irene's letter and decide what to tell the King."
    supportAdler(10)
    msg("Irene accepts that you meant no harm, but refuses to be a pawn in Holmes's plan. She leaves freely and leaves a letter for him.")
    spend(5)
    return world.SUCCESS
  },
})

new Cmd('HelpHolmes', {
  regex:/^(?:help|rescue) holmes$/,
  script:function() {
    if (game.story.phase !== "POLICE" || game.story.operationState !== "POLICE_RESPONSE") return failedmsg("Holmes is not dealing with the police.")
    if (game.story.holmesTrust < 65 || game.story.cluesFound < 4) return failedmsg("You need Holmes's trust and enough evidence to persuade the police that this was a misunderstanding.")
    game.story.policeCleared = true
    game.story.phase = "BURGLARY"
    game.story.operationState = "BURGLARY_SEARCH"
    game.story.objective = "Search Briony Lodge quietly while Holmes keeps watch."
    addSuspicion(-10)
    msg("You produce a coherent account of your investigation. The officers release Holmes and turn their attention elsewhere.")
    spend(10)
    return world.SUCCESS
  },
})

new Cmd('SurrenderHolmes', {
  regex:/^(?:surrender|let) holmes (?:to )?the police$/,
  script:function() {
    if (game.story.phase !== "POLICE" || game.story.operationState !== "POLICE_RESPONSE") return failedmsg("The police are not here.")
    game.story.policeArrested = true
    game.story.operationState = "RESOLVED"
    game.story.phase = "RESOLUTION"
    game.story.objective = "The police have taken Holmes into custody. Resolve the case."
    moveStoryNpc(w.holmes, "Offstage")
    msg("You stand aside. Holmes is taken into custody, and the photograph remains undiscovered.")
    spend(5)
    return world.SUCCESS
  },
})

new Cmd('CaptureAdler', {
  regex:/^(?:capture|arrest) (?:irene|adler)$/,
  script:function() {
    if (!game.story.photoLocationKnown || !game.story.photographRecovered) return failedmsg("Recover the photograph before attempting to confront Irene.")
    if (game.story.warnedAdler || game.story.adlerEscaped || w.irene.loc === "Offstage") return failedmsg("Irene has already escaped.")
    if (player.loc !== "BrionyLodge" || w.irene.loc !== "BrionyLodge") return failedmsg("Irene must still be at Briony Lodge.")
    if (game.story.holmesTrust < 75 || game.story.suspicion >= 50) return failedmsg("Holmes needs your full cooperation, and the approach must not alert Irene.")
    game.story.adlerCaptured = true
    game.story.adlerReleased = false
    moveStoryNpc(w.irene, "Offstage")
    game.story.objective = "Return the photograph to the King."
    msg("Holmes blocks the door as you recover the photograph. Irene is detained without violence.")
    spend(5)
    return world.SUCCESS
  },
})

new Cmd('LetAdlerGo', {
  regex:/^(?:let|allow) (?:irene|adler) (?:go|leave|escape)$/,
  script:function() {
    if (!game.story.photoLocationKnown || game.story.phase !== "RESOLUTION") return failedmsg("Wait until the photograph's hiding place has been revealed.")
    if (game.story.adlerCaptured) return failedmsg("Irene is already in custody.")
    if (game.story.adlerReleased) return failedmsg("Irene has already been allowed to leave.")
    if (player.loc !== "BrionyLodge" || w.irene.loc !== "BrionyLodge") return failedmsg("Irene must still be at Briony Lodge.")
    game.story.adlerReleased = true
    game.story.adlerEscaped = true
    w.irene_letter.hidden = false
    moveStoryNpc(w.irene, "Offstage")
    supportAdler(10)
    supportHolmes(-5)
    game.story.objective = "Read Irene's letter, or tell the King what became of the photograph."
    msg("You let Irene leave with her freedom. Holmes does not try to stop her.")
    spend(3)
    return world.SUCCESS
  },
})

new Cmd('ReturnPhotograph', {
  regex:/^(?:return|give) (?:the )?(?:photograph|photo) to (?:the )?king$/,
  script:function() {
    if (!game.story.photographRecovered || w.photograph.loc !== player.name) return failedmsg("You must have recovered the photograph before returning it.")
    if (player.loc !== "Bakerstreet") return failedmsg("Take the photograph to Baker Street to return it to the King.")
    if (!game.story.visitorArrived || w.king.loc !== "Bakerstreet") return failedmsg("The King is not at Baker Street to receive the photograph.")
    if (game.story.kingRewarded) return failedmsg("The King has already received the photograph.")
    w.photograph.moveToFrom(player, w.king)
    game.story.kingRewarded = true
    supportKing(20)
    game.story.objective = "The King has the photograph. Resolve the case."
    msg("The King accepts the photograph with visible relief and promises the reward.")
    spend(5)
    return world.SUCCESS
  },
})

new Cmd('TellKing', {
  regex:/^(?:tell|inform) (?:the )?king (?:about|of) (?:irene|adler|the letter|her escape)$/,
  script:function() {
    if (player.loc !== "Bakerstreet") return failedmsg("Return to Baker Street to speak with the King.")
    if (!game.story.visitorArrived || w.king.loc !== "Bakerstreet") return failedmsg("The King is not at Baker Street to hear your report.")
    if (!game.story.letterDiscovered) return failedmsg("You need to read Irene's letter before explaining her decision.")
    if (game.story.kingRewarded) return failedmsg("You have already settled the case with the King.")
    game.story.kingRewarded = true
    supportKing(10)
    game.story.objective = "The King knows Irene has escaped. Resolve the case."
    msg("You explain that Irene has chosen her own future and left the photograph out of the King's reach. The King accepts the news with resignation.")
    spend(5)
    return world.SUCCESS
  },
})

new Cmd('ResolveEnding', {
  regex:/^(?:resolve|finish) (?:the )?(?:case|ending)$/,
  script:function() {
    if (game.story.endingSequenceComplete) return failedmsg("The case has already been resolved.")
    if (game.story.phase === "RESOLUTION" && game.story.rocketThrown && game.story.photoLocationKnown && !game.story.adlerCaptured && !game.story.adlerReleased) {
      return failedmsg("Irene has not yet left or been captured. Decide what to do, or wait for her to leave.")
    }
    const ending = determineEnding()
    game.ending = ending
    game.story.phase = "RESOLUTION"
    game.story.endingSequenceComplete = true

    if (ending === "WATSON_BETRAYAL_ENDING") {
      msg("Watson's loyalty to Irene prevails: she escapes, Holmes discovers the warning, and their friendship is left bitterly altered.")
    }
    else if (ending === "HOLMES_VICTORY_ENDING") {
      msg("Holmes has recovered the photograph, Irene has been detained, and the King receives the evidence. The case is closed in Holmes's favor.")
    }
    else if (ending === "ADLER_TOTAL_VICTORY") {
      msg("Adler escapes with the scandal intact. The King is vulnerable, and Holmes must acknowledge a rival who has beaten him.")
    }
    else if (ending === "GOLDEN_ROUTE") {
      msg("THE WOMAN: Adler outsmarts Holmes, but Watson has kept faith with both rival and king. The photograph is safe, Adler is free, and Holmes respects the woman who defeated him.")
    }
    else if (ending === "CANON_ENDING") {
      msg(`
        Irene Adler has escaped the King's reach. A photograph
        and a letter remain behind.

        Holmes folds the photograph carefully away.

        And when he speaks of Irene Adler, or when he refers
        to her photograph, it is always under the honourable
        title of the woman.
  `)
    }
    else if (ending === "BURGLARY_ENDING") {
      msg("Watson's quiet search recovers the photograph. Holmes and Watson escape Briony Lodge without exposing their deception.")
    }
    else if (ending === "POLICE_ENDING") {
      msg("The police take Holmes into custody. The case is halted, and the photograph remains in Irene's keeping.")
    }
    else if (ending === "COUNTER_SURVEILLANCE_ENDING") {
      msg("Irene's watchers defeat the operation. She escapes with the photograph, leaving Holmes to reconsider his methods.")
    }
    else {
      msg("The hiding place remains unknown and the investigation fails to resolve the King's crisis.")
    }
    return world.SUCCESS_NO_TURNSCRIPTS
  },
})

const originalEnterRoom = world.enterRoom;

world.enterRoom = function(exit) {
  const previousLocation = player.previousLoc;
  const room = w[player.loc];

  if (room.bg) {
    document.body.style.backgroundImage = `url('${room.bg}')`;
  }

  originalEnterRoom.call(world, exit);
  if (!game.story.enteredRoom) {
    game.story.enteredRoom = true;
  }
  else if (previousLocation && previousLocation !== player.loc) {
    spend(2);
  }
};
