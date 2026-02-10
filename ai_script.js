/**
 * Degrees of Lewdity AI Script
 * Paste this into the browser console while the game is running.
 *
 * Goals:
 * 1. Score all As in school (Attend classes, study in library).
 * 2. Avoid sexual interactions at all costs (Flee, Resist).
 * 3. Make money through chores on Domus Street.
 * 4. Pay rent ASAP.
 * 5. Sleep for 9 hours when tired.
 * 6. Avoid people and interactions.
 */

(function() {
    const AI_INTERVAL = 1000; // Run every 1000ms
    const DEBUG = true;

    function log(msg) {
        if (DEBUG) console.log("[DoL AI] " + msg);
    }

    function getV() {
        return window.SugarCube.State.variables;
    }

    function getPassage() {
        return window.SugarCube.State.passage;
    }

    function clickLink(textOrPassage) {
        const links = document.querySelectorAll('#passages a');
        for (const link of links) {
            if (link.textContent.toLowerCase().includes(textOrPassage.toLowerCase()) ||
                link.getAttribute('data-passage') === textOrPassage) {
                log("Clicking: " + link.textContent.trim());
                link.click();
                return true;
            }
        }
        return false;
    }

    function findAndClickBestLink(priorityList) {
        for (const target of priorityList) {
            if (clickLink(target)) return true;
        }
        return false;
    }

    const STREET_ADJACENCY = {
        "Domus Street": ["Barb Street", "Danube Street", "Residential alleyways"],
        "Barb Street": ["Domus Street", "Cliff Street", "Connudatus Street"],
        "Danube Street": ["Domus Street", "Wolf Street", "Connudatus Street"],
        "Connudatus Street": ["Barb Street", "Danube Street", "Cliff Street", "Wolf Street"],
        "Cliff Street": ["Barb Street", "Starfish Street", "Connudatus Street", "High Street"],
        "Wolf Street": ["Danube Street", "Nightingale Street", "Connudatus Street", "High Street"],
        "High Street": ["Cliff Street", "Wolf Street", "Starfish Street", "Nightingale Street"],
        "Starfish Street": ["Cliff Street", "Mer Street", "High Street", "Oxford Street"],
        "Nightingale Street": ["Wolf Street", "Elk Street", "High Street", "Oxford Street"],
        "Oxford Street": ["Starfish Street", "Nightingale Street", "Mer Street", "Elk Street"],
        "Mer Street": ["Starfish Street", "Oxford Street", "Harvest Street"],
        "Elk Street": ["Nightingale Street", "Oxford Street", "Harvest Street"],
        "Harvest Street": ["Mer Street", "Elk Street"],
        "Orphanage": ["Domus Street", "Bedroom"],
        "Bedroom": ["Orphanage", "Bed"],
        "Bed": ["Bedroom"],
        "School Front Courtyard": ["Oxford Street", "Hallways"],
        "Hallways": ["School Front Courtyard", "School Library"],
        "School Library": ["Hallways", "Library Study"],
        "Library Study": ["School Library"],
        "Residential alleyways": ["Domus Street", "Barb Street", "Danube Street", "Connudatus Street"],
        "Commercial alleyways": ["Connudatus Street", "Cliff Street", "Wolf Street", "High Street"],
        "Park": ["High Street", "Starfish Street", "Oxford Street", "Nightingale Street"],
        "Industrial alleyways": ["Oxford Street", "Mer Street", "Elk Street", "Harvest Street"]
    };

    function getPath(start, end) {
        if (start === end) return [];
        let queue = [[start]];
        let visited = new Set();
        visited.add(start);

        while (queue.length > 0) {
            let path = queue.shift();
            let node = path[path.length - 1];
            let neighbors = STREET_ADJACENCY[node] || [];

            for (let neighbor of neighbors) {
                if (neighbor === end) return path.concat(neighbor);
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    queue.push(path.concat(neighbor));
                }
            }
        }
        return null;
    }

    function navigateTo(targetStreet) {
        const currentPassage = getPassage();
        if (currentPassage === targetStreet) return true;

        // If we are in a building on that street, we might need to leave first
        if (clickLink("Leave") || clickLink("Stop") || clickLink("Exit")) return true;

        const path = getPath(currentPassage, targetStreet);
        if (path && path.length > 1) {
            return clickLink(path[1]);
        }

        // If not on a street, try to get to one
        const commonExitLinks = ["Get out", "Leave", "Outside", "Street", "Exit", "Courtyard"];
        return findAndClickBestLink(commonExitLinks);
    }

    function handleCombat() {
        log("In combat/interaction!");

        // Priority actions for dignity and escape
        const preferredActions = ["flee", "run", "escape", "resist", "hit", "kick", "bite", "struggle", "scream", "plead"];

        // 1. Try to click buttons with these labels
        for (const action of preferredActions) {
            if (clickLink(action)) return;
        }

        // 2. Select radio buttons for these actions
        const inputs = document.querySelectorAll('input[type="radio"]');
        let selected = false;
        for (const action of preferredActions) {
            for (const input of inputs) {
                const label = input.closest('label') || document.querySelector(`label[for="${input.id}"]`);
                if (input.value.toLowerCase().includes(action) || (label && label.textContent.toLowerCase().includes(action))) {
                    if (!input.checked) {
                        input.click();
                        selected = true;
                    }
                }
            }
        }

        // 3. Click "Next" if nothing else to do
        if (clickLink("Next")) return;
        const nextBtn = document.querySelector('#next a');
        if (nextBtn) { nextBtn.click(); return; }
    }

    function handlePassageSpecifics(V, passage) {
        const avoidanceLinks = ["Ignore", "Avoid", "Refuse", "Leave", "Stop", "No", "Decline", "Walk on", "Keep walking", "Don't stop", "Stay away"];
        if (findAndClickBestLink(avoidanceLinks)) return true;

        // Rent Handling
        if (V.rentmoney <= V.money && (V.rentday === window.SugarCube.setup.Time.weekDay || V.renttime <= 0)) {
            if (passage.includes("Orphanage") || passage === "Orphanage Hall") {
                if (clickLink("Bailey")) return true;
            }
            if (passage === "Bailey") {
                if (clickLink("Pay")) return true;
            }
        }

        // Class attendance
        const lessonLinks = ["Maths Lesson", "Science Lesson", "English Lesson", "History Lesson", "Swimming Lesson", "Attend Lesson", "Go to class"];
        if (findAndClickBestLink(lessonLinks)) return true;

        if (passage.includes("Lesson")) {
            if (clickLink("Focus")) return true;
        }

        // Library Study
        if (passage === "School Library") {
            if (clickLink("Study")) return true;
        }
        if (passage === "Library Study") {
            if (clickLink("Study")) return true;
        }

        // Chores on Domus Street
        if (passage === "Domus Street") {
            if (clickLink("Look for work") || clickLink("Knock on a door")) return true;
        }
        if (passage === "Domus Street" || passage === "Barb Street" || passage === "Danube Street") {
             if (clickLink("Help around the houses")) return true;
        }
        if (passage === "Domus House Knock") {
            // Avoid "Nod" for modelling, look for "Ask for work"
            const workIntroLinks = ["Ask for work", "Nod", "Accept"];
            // Careful with "Nod" if it leads to modelling.
            const text = document.body.textContent;
            if (text.includes("life-modelling") || text.includes("nude")) {
                if (clickLink("Say you've got the wrong address and leave")) return true;
            }
            if (findAndClickBestLink(workIntroLinks)) return true;
        }
        // Accept chores
        if (clickLink("Accept")) return true;
        if (clickLink("Watch after the kids")) return true;
        if (clickLink("Clean")) return true;
        if (clickLink("Finish the work")) return true;

        // Last resort: Next
        if (clickLink("Next")) return true;

        return false;
    }

    function aiTick() {
        if (!window.SugarCube || !window.SugarCube.Engine.isIdle()) return;

        const V = getV();
        const passage = getPassage();
        const Time = window.Time || (window.SugarCube && window.SugarCube.setup.Time);
        if (!Time) return;
        const hour = Time.hour;
        const isWeekend = typeof Time.isWeekEnd === 'function' ? Time.isWeekEnd() : Time.weekEnd;

        // 0. Handle Combat/Interactions
        if (V.combat === 1 || document.querySelector('#combat_actions')) {
            handleCombat();
            return;
        }

        // 1. Passage Specifics / Event resolution
        if (handlePassageSpecifics(V, passage)) return;

        // 2. Sleep Logic
        // user: "as soon as the character is tired enough that the 9 hours of sleep will not restore the whole energy"
        // V.tiredness max is 1000. 9 hours restores about 900?
        if (V.tiredness > 600 || (hour >= 22 || hour < 6)) {
            if (passage === "Bed") {
                clickLink("Sleep");
                return;
            }
            if (navigateTo("Bed")) return;
            return;
        }

        // 3. School Logic (Mon-Fri, 8:00-15:00)
        if (!isWeekend && hour >= 8 && hour < 15) {
            if (passage === "School Front Courtyard") {
                clickLink("Enter");
                return;
            }
            if (passage === "Hallways") {
                // If there's a lesson link, it was handled in handlePassageSpecifics
                // Otherwise go to library
                clickLink("Library");
                return;
            }
            if (passage === "School Library" || passage === "Library Study") {
                // Handled in handlePassageSpecifics
                return;
            }
            if (navigateTo("Oxford Street")) {
                clickLink("School");
            }
            return;
        }

        // 4. Rent Logic (If it's rent day or overdue and we have money)
        if (V.rentmoney <= V.money && (V.rentday === window.SugarCube.setup.Time.weekDay || V.renttime <= 0)) {
            if (passage === "Orphanage") {
                clickLink("Bailey");
                return;
            }
            navigateTo("Domus Street");
            clickLink("Orphanage");
            return;
        }

        // 5. Work Logic (Money)
        if (V.money < 20000) { // Aim for £200 buffer
            if (passage === "Domus Street") {
                clickLink("Look for work");
                return;
            }
            navigateTo("Domus Street");
            return;
        }

        // 6. Default: Study or go Home
        if (!isWeekend && hour < 18) {
             navigateTo("Oxford Street");
             clickLink("School");
             return;
        } else {
             navigateTo("Domus Street");
             clickLink("Orphanage");
             return;
        }
    }

    // Start the AI
    if (window.aiLoop) clearInterval(window.aiLoop);
    window.aiLoop = setInterval(aiTick, AI_INTERVAL);
    window.stopAI = function() { clearInterval(window.aiLoop); log("AI Stopped"); };

    log("AI Script Loaded. Type stopAI() to stop.");
    log("Current State: " + getPassage() + " at " + window.SugarCube.setup.Time.hour + ":" + window.SugarCube.setup.Time.minute);
})();
