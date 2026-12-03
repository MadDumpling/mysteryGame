"use strict"

const CASE_START_MINUTES = 19 * 60
const MINUTES_PER_DAY = 24 * 60

const scrollPageToEnd = io.scrollToEnd
io.scrollToEnd = function() {
	if (settings.autoscroll) {
		const output = document.getElementById("output")
		if (output) output.scrollTop = output.scrollHeight
	}
	scrollPageToEnd()
}

function getCaseMinutes() {
	return game.storyTime || 0
}

function getCaseDay(minutes) {
	minutes = minutes === undefined ? getCaseMinutes() : minutes
	return Math.floor((CASE_START_MINUTES + minutes) / MINUTES_PER_DAY) + 1
}

function getCasePeriod(minutes) {
	minutes = minutes === undefined ? getCaseMinutes() : minutes
	const hour = Math.floor((CASE_START_MINUTES + minutes) / 60) % 24
	if (hour >= 5 && hour < 12) return "Morning"
	if (hour >= 12 && hour < 17) return "Afternoon"
	if (hour >= 17 && hour < 21) return "Evening"
	return "Night"
}

function formatCaseTime(minutes) {
	minutes = minutes === undefined ? getCaseMinutes() : minutes
	const wallMinutes = (CASE_START_MINUTES + minutes) % MINUTES_PER_DAY
	const hour24 = Math.floor(wallMinutes / 60)
	const minute = wallMinutes % 60
	const suffix = hour24 >= 12 ? "PM" : "AM"
	const hour12 = hour24 % 12 || 12
	return hour12 + ":" + (minute < 10 ? "0" : "") + minute + " " + suffix
}

function getCaseTimeline() {
	return "Day " + getCaseDay() + " - " + getCasePeriod() + " - " + formatCaseTime()
}

function advanceTime(minutes) {
	const amount = Math.max(0, parseInt(minutes, 10) || 0)
	game.storyTime += amount
	processTimeline()
	world.update()
}

function spend(minutes) {
	advanceTime(minutes)
}

function processTimeline() {
	for (const event of game.timeline) {
		if (!event.triggered && game.storyTime >= event.time) {
			event.triggered = true
			fireTimelineEvent(event.id)
		}
	}
}

function fireTimelineEvent(id) {
	switch (id) {
	case "king_arrives":
		moveStoryNpc(w.king, "Bakerstreet")
		w.king.hidden = false
		game.story.visitorArrived = true
		game.story.phase = "VISITOR"
		if (game.story.noteExamined) game.story.objective = "Ask the King about Irene Adler and the photograph."
		msg("The sound of a carriage rises from the street. A masked visitor has arrived at Baker Street.")
		completeAct1Objective()
		break
	case "morning_begins":
		moveStoryNpc(w.irene, "BrionyLodge")
		w.irene.hidden = false
		game.story.phase = game.story.caseAccepted ? "MORNING_INVESTIGATION" : game.story.phase
		break
	case "norton_arrives":
		moveStoryNpc(w.godfrey, "BrionyLodge")
		w.godfrey.hidden = false
		msg("Godfrey Norton arrives at Briony Lodge in a hansom cab.")
		break
	case "norton_reaches_church":
		moveStoryNpc(w.godfrey, "StMonicasChurch")
		msg("Norton hurries to St. Monica's Church and calls for a witness.")
		break
	case "wedding_passes":
		game.story.phase = "PLANNING"
		w.wedding_token.hidden = false
		if (!game.weddingWitnessed) {
			game.story.weddingMissed = true
			recordMistake("wedding_missed")
			game.story.objective = "The wedding has passed. Speak with Holmes about the evening operation."
			msg("The wedding is over. Norton and Irene leave the church without you as their witness.")
		}
		break
	case "irene_leaves":
		moveStoryNpc(w.irene, "SerpentineAvenue")
		msg("Irene leaves Briony Lodge for her five o'clock drive.")
		break
	case "irene_returns":
		moveStoryNpc(w.irene, "BrionyLodge")
		msg("Irene returns to Briony Lodge, alert and composed.")
		break
	case "fire_scene":
		if (game.story.caseAccepted && game.story.warnedAdler) {
			game.story.adlerEscaped = true
			game.story.adlerReleased = true
			game.story.operationState = "RESOLVED"
			game.story.phase = "RESOLUTION"
			w.irene_letter.hidden = false
			moveStoryNpc(w.irene, "Offstage")
			game.story.objective = "Find Irene's letter and decide what to tell the King."
			msg("Irene has left Briony Lodge. Holmes's plan cannot proceed; a letter remains behind.")
		}
		else if (game.story.caseAccepted && game.story.planAccepted) {
			game.story.phase = "FIRE_OPERATION"
			game.story.operationState = "WAITING_FOR_SIGNAL"
			game.story.objective = "Wait near Briony Lodge for Holmes's signal."
			msg("At Briony Lodge, Holmes takes his position. The smoke-rocket operation is ready.")
		}
		else if (game.story.caseAccepted && game.story.operationState === "REFUSED") {
			startBurglaryRoute("Holmes's plan was refused.")
		}
		break
	case "signal_deadline":
		if (game.story.caseAccepted && game.story.planAccepted && (game.story.operationState === "WAITING_FOR_SIGNAL" || game.story.operationState === "SIGNAL_GIVEN")) {
			game.story.missedSignal = true
			recordMistake("missed_signal")
			startBurglaryRoute("Holmes's signal was missed.")
		}
		break
	case "adler_escapes":
		if (game.story.phase === "RESOLUTION" && game.story.rocketThrown && !game.story.rocketThrownEarly && game.story.photoLocationKnown && !game.story.adlerCaptured && !game.story.adlerReleased) {
			game.story.adlerEscaped = true
			game.story.adlerReleased = true
			game.story.operationState = "RESOLVED"
			game.story.phase = "RESOLUTION"
			w.irene_letter.hidden = false
			if (w.irene.loc !== "Offstage") moveStoryNpc(w.irene, "Offstage")
			game.story.objective = "Read Irene's letter and decide what to tell the King."
			msg("Irene leaves Briony Lodge quietly. A letter for Holmes is left behind.")
		}
		break
	}
}

function advanceToStoryTime(target) {
	if (target > getCaseMinutes()) advanceTime(target - getCaseMinutes())
}

function minutesUntilClockTime(hour, minute, suffix) {
	const now = getCaseMinutes()
	const wallNow = (CASE_START_MINUTES + now) % MINUTES_PER_DAY
	let targetHour = hour % 12
	if (suffix.toLowerCase() === "pm") targetHour += 12
	const target = targetHour * 60 + minute
	const delta = (target - wallNow + MINUTES_PER_DAY) % MINUTES_PER_DAY
	return delta
}

function addSuspicion(amount) {
	game.story.suspicion = Math.max(0, (game.story.suspicion || 0) + amount)
}

function recordMistake(id) {
	if (!game.story.mistakes) game.story.mistakes = []
	if (game.story.mistakes.indexOf(id) === -1) game.story.mistakes.push(id)
}

function recordClue(id) {
	if (!game.story.clues) game.story.clues = []
	if (game.story.clues.indexOf(id) !== -1) return false
	game.story.clues.push(id)
	game.story.cluesFound = game.story.clues.length
	return true
}

function triggerCounterSurveillance(reason) {
	if (game.story.counterSurveillanceResolved || game.story.phase === "COUNTER_SURVEILLANCE") return false
	game.story.counterSurveillanceTriggered = true
	game.story.counterSurveillanceReason = reason
	game.story.phase = "COUNTER_SURVEILLANCE"
	game.story.operationState = "COUNTER_SURVEILLANCE"
	game.story.objective = "Evade Irene's counter-surveillance or appeal to her."
	msg(reason === "early_rocket"
		? "The premature rocket alerts Irene. She vanishes into the street while her watchers close in."
		: "Irene detects the deception. Her watchers converge on Briony Lodge.")
	return true
}

function startBurglaryRoute(reason) {
	game.story.phase = "BURGLARY"
	game.story.operationState = "BURGLARY_SEARCH"
	game.story.objective = "Search Briony Lodge quietly and find the photograph."
	msg(reason + " Holmes proposes a stealthy search of the house.")
}

function startPoliceSequence() {
	game.story.phase = "POLICE"
	game.story.operationState = "POLICE_RESPONSE"
	game.story.objective = "Decide how to get Holmes clear of the police."
	msg("The crowd's alarm brings the police. Holmes is cornered, and the investigation is interrupted.")
}

function supportHolmes(amount) {
	game.story.holmesTrust = Math.min(100, Math.max(0, game.story.holmesTrust + (amount || 5)))
}

function supportAdler(amount) {
	game.story.adlerRespect = Math.min(100, Math.max(0, game.story.adlerRespect + (amount || 10)))
	game.story.holmesTrust = Math.max(0, game.story.holmesTrust - (amount || 10))
}

function supportKing(amount) {
	game.story.kingFavor = Math.min(100, Math.max(0, game.story.kingFavor + (amount || 5)))
}

function determineFireSceneOutcome() {
	if (game.story.warnedAdler) return "ADLER_ESCAPES"
	if (game.story.rocketThrownEarly) return "COUNTER_SURVEILLANCE"
	if (game.story.missedSignal) return "BURGLARY_ROUTE"
	if (game.story.fightInterference) return "POLICE_ROUTE"
	return "CANON"
}

function determineEnding() {
	if (game.story.warnedAdler) return "WATSON_BETRAYAL_ENDING"
	if (game.story.policeArrested) return "POLICE_ENDING"
	if (game.story.adlerCaptured && game.story.photographRecovered && game.story.kingRewarded) return "HOLMES_VICTORY_ENDING"
	if (
		game.story.adlerReleased &&
		game.story.photoLocationKnown &&
		game.story.cluesFound >= 6 &&
		game.story.holmesTrust >= 75 &&
		game.story.adlerRespect >= 30 &&
		game.story.suspicion < 25 &&
		game.story.mistakes.length === 0 &&
		game.story.perfectExecution
	) return "GOLDEN_ROUTE"
	if (game.story.suspicion >= 75 || game.story.adlerTotalVictory) return "ADLER_TOTAL_VICTORY"
	if (game.story.burglaryComplete && game.story.photographRecovered) return "BURGLARY_ENDING"
	if (game.story.adlerReleased && game.story.letterDiscovered) return "CANON_ENDING"
	if (game.story.counterSurveillanceOutcome === "ADLER_ESCAPED") return "COUNTER_SURVEILLANCE_ENDING"
	return "FAILURE_ENDING"
}

function completeAct1Objective() {
	if (game.story.noteExamined && game.story.visitorArrived && game.story.kingRevealed && game.story.caseAccepted) {
		game.story.act = 2
		game.story.objective = "Investigate the mews, then follow Norton to St. Monica's Church."
	}
}
