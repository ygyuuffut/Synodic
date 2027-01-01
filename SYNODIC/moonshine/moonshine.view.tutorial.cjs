/* 043. Examples use embedded captures of the mobile controls.
   Explanations stay in the DOM and never send game commands. */
(function(){
  'use strict';
  var api=LUNAR.api.moonshine,log=api.logger.scope('MOONSHINE.tutorial');
  function node(tag,type,text){
    var n=document.createElement(tag);
    if(type)n.className='MOONSHINE-tut-'+type;
    if(text!=null)n.textContent=text;
    return n;
  }
  // Hotspot centres and optional control bounds are measured on each 330 × 456 plate.
  var commonLessons=[
    ["Start", "profile_home", "Your first run", "Tap a gold circle or its control for help. Swipe the picture left or right past halfway to turn the page. Slide the top bar to find more tabs. In a run, tap the person icon, then the bookmark to reopen this guide.", [
      [258, 184, "Play", "Tap Play on the home screen. The first time, choose Yes for this guide or Later to go straight to character selection. Close the guide to continue.", [14, 164, 300, 40]],
      [214, 292, "Deploy", "Use the arrows on Select Your Tiny to choose an unlocked character. Tap Deploy at the bottom right to meet Professor Arc.", [233, 273, 96, 41]],
      [246, 345, "Continue Run", "If you refresh the page during a run, tap OK in Synodic Recovery to return to the main menu. Continue Run opens this edition’s newest save. Tap Load to choose a save yourself. Progress since your last save is lost.", [35, 327, 260, 37]],
      [84, 386, "New Run", "The next Auto Save replaces only this edition’s previous Auto Save. You keep your manual slots and the other edition’s saves. Tap Cancel to go back.", [35, 368, 260, 37]],
      [232, 428, "Load", "Open a current slot and tap LOAD to resume. For an older save, tap IMPORT and choose one of this edition’s three manual slots. Choosing a filled slot permanently replaces its save. Back it up with EXPORT first.", [35, 410, 260, 37]]
    ]],
    ["Upgrade", "manufacturing", "Your first upgrade", "At Professor Arc, open Actions and choose Upgrade. Finish any card removal before you choose Explore Lab or Embark.", [
      [245, 56, "Upgrade", "Tap the gold row to highlight it, then tap it again to see the offers. If it’s already highlighted, tap once.", [15, 37, 290, 36]],
      [137, 180, "Compare the offers", "Tap a card to select it. Tap it again to read its effect. Tap outside the preview to return and compare another card.", [75, 100, 178, 207]],
      [214, 312, "Confirm", "If you have removable cards, confirming Cache Cleanser opens card selection right away. Pick the number shown, tap Confirm, then tap outside the receipt to close it.", [196, 326, 65, 30]],
      [258, 389, "Explore Lab", "After Cache Cleanser, reopen Actions and choose Explore Lab. Entering the Lab saves your updated deck. Tap Embark via Vent when you’re ready.", [17, 371, 285, 34]],
      [182, 427, "Embark", "Leave directly from Arc’s room. At “Begin the Run?” tap Embark to start, or Not yet to stay. If the exit is dim, check your upgrade.", [17, 411, 285, 34]]
    ]],
    ["Story", "dev_talk", "Read and choose", "Swipe up inside a passage to read more. Continue turns the page. When it changes to Actions, open the list. These are examples from different scenes.", [
      [270, 231, "Preview a choice", "Tap a choice to expand it and read the full text. Tap it again to act. You can tap a different row to compare choices, or Close to return to the story.", [12, 207, 299, 66]],
      [246, 97, "Grey choices", "Continue is grey here because the scan is unfinished. Tap a dim choice to check its condition. For a requirement, the first value is yours and the second is the target. A cost is spent when you act.", [14, 76, 298, 39]],
      [213, 182, "Check the warning", "A red warning triangle marks a choice that ends your run. Read it before you confirm. Choose another option if you want to keep going.", [14, 165, 298, 36]],
      [108, 427, "View CG", "View the artwork without the dialogue. Tap the exit icon to return to the same page. In combat, if the artwork closes on its own, you can use your combat controls again.", [4, 411, 92, 43]],
      [223, 427, "Actions", "Tap Actions at the bottom right to see your choices. In Communicate with Avery, Continue at the end of a reply takes you back to her opening line, just like Go Back. Tap Actions again to choose another topic.", [243, 412, 84, 41]]
    ]],
    ["Map", "dev_map", "Find your route", "You may meet someone before the map appears. On the map, find the red dot and follow a bright line. Tap the destination itself to travel.", [
      [204, 34, "Your position", "The red dot marks your current node. Bright paths lead to available destinations. Dim or locked nodes can’t be entered from here.", [145, 11, 42, 44]],
      [118, 77, "Events and rest", "A question mark opens an event. The bed marks a rest stop. A gear marks a shop where you can spend Data.", [140, 56, 52, 45]],
      [222, 123, "Combat", "Crossed swords lead to combat. Check your health and deck before choosing a fight. A crown marks a boss.", [170, 102, 50, 42]],
      [102, 383, "Current Location Info", "Tap the information icon to identify map symbols and check the current area. A gear on a map node marks an upgrade shop.", [84, 397, 43, 44]],
      [165, 383, "Player Profile", "Tap the person icon to see your stats and inspect your deck. The bookmark between Upgrades and Close opens this guide. Close the guide to return to your profile.", [143, 397, 43, 44]],
      [227, 383, "In-Game Settings", "Tap the gear for settings, saving and returning to the main menu. Cancel keeps your current scene open. Close the panel to return to the map.", [203, 397, 43, 44]]
    ]],
    ["Combat", "dev_combat", "Know your objective", "Tap OK if a prelude appears. Check your objective before playing a card. You may only need to deal a certain amount of damage or survive for a few turns.", [
      [125, 102, "Combat Info", "Tap the enemy portrait to read active effects. Use the arrows to compare your effects and your ally’s, if present. Close returns to your hand.", [18, 31, 132, 108]],
      [273, 124, "Next Move", "Check the incoming attack. Play Dodge for Block against a physical hit, or Blast to deal damage.", [157, 98, 150, 45]],
      [269, 26, "Surrender", "The flag opens a warning. Keep Fighting returns to your hand. Succumb counts as a loss and may change your route.", [279, 9, 33, 30]],
      [53, 401, "Your stats", "Your counters show health, affinity and Block. Block absorbs physical damage. Mental attacks can still get through.", [20, 366, 75, 76]],
      [281, 394, "Your objective", "Tap your portrait at the bottom right. Look under Combat Segment Objectives. Here the Attack Threshold is 59/60. Deal 1 more damage to win.", [244, 368, 68, 78]]
    ]],
    ["Hand", "save_deck", "Play a card", "Tap a card once to raise it and again to play it. Tap empty space to deselect. The top banner shows an example of a separate targeting step.", [
      [286, 79, "Choose a target", "Some cards ask for another target. Tap an eligible card, then tap it again to confirm. When choosing a card to hold, tap the banner to cancel.", [0, 23, 330, 75]],
      [259, 167, "Change piles", "Use the arrows to check Draw Pile, Discarded and Exhausted. Return to View - Hand to play cards or end the turn.", [273, 149, 56, 37]],
      [191, 221, "Play Blast", "Blast is raised here. Its top number is the energy cost. If you can afford it, tap Blast again to attack. A large prohibition symbol means a card is locked for play.", [111, 181, 106, 141]],
      [111, 350, "View Card", "Select a card and tap View Card to read it without spending energy. Tap outside the detail to go back.", [91, 354, 69, 44]],
      [196, 350, "End Turn", "The lightning bolt shows your remaining energy. Finish any pending selection, then tap End Turn when you’re done. Read the enemy action and tap Continue when it appears.", [166, 354, 71, 44]]
    ]],
    ["Cards", "collections_bookmark", "Look inside a card", "Open a card in your deck or the Compendium, or use View Card in combat. A stack symbol marks a card with possible contents. A chain symbol marks linked cards.", [
      [204, 403, "Swipe between pages", "Swipe past halfway in either direction to see the contents. Swipe again to return. A chain cycles through the related cards one at a time.", [42, 385, 246, 35]],
      [124, 119, "Check an outcome", "The percentage on a small card is its chance. Tap a card to read its effect. Previewing it doesn’t grant it or use a charge. If there are more than four cards, scroll down to see them.", [43, 65, 243, 313]],
      [304, 330, "Go back", "Tap outside a child card to return to the same position in the list. Tap the background outside the main panel to close it.", [294, 39, 36, 380]]
    ]],
    ["Scan", "scanner", "Catch the hearts", "Tap a scan choice in Actions twice to confirm. Switched from desktop mid-scan? Open Actions and tap Scan twice to resume with the hearts you already caught.", [
      [232, 58, "Scan", "Tap the gold Scan row in Actions to select it. Tap again to open the scanner. For scans started here, finish the scan to unlock Continue.", [12, 37, 300, 37]],
      [104, 293, "Catch a heart", "Tap the gold hearts as they appear. Each hit reveals a clue. If Freeze is available, use it once to hold the hearts still for a moment.", [30, 246, 100, 100]],
      [268, 128, "Report", "Open the report to read the clues you’ve found. Switch back to Scanner to catch the remaining hearts.", [277, 99, 51, 29]],
      [219, 423, "Close", "Return to Actions. A scan started on desktop keeps its original story choices. Reopen Scan to catch more hearts before moving on.", [235, 403, 94, 44]]
    ]],
    ["Regions", "scan_report", "Explore a scan map", "The pin shows your current location. Look for faint circles across the map. These examples explain the controls without using a real scan.", [
      [124, 36, "Viewing angles", "This map has one view. When other numbered tabs appear, tap them to find more circles. Your discoveries carry over between angles.", [112, 23, 100, 23]],
      [180, 176, "Scan a region", "In the scanner, tap a faint circle to read about that region below. The pin shows your location. Look for any remaining circles in every view.", [57, 53, 181, 222]],
      [231, 229, "Zoom and pan", "Spread two fingers to zoom in. Drag the map to reach a small target. Pinch to zoom back out.", [222, 275, 51, 68]],
      [250, 37, "Check your report", "Open Report to check for missing entries. Read all required regions to collect the bonus automatically.", [225, 8, 50, 30]],
      [124, 394, "Scan bonus", "Complete a diagram for the first time to raise your Data cap. Completing it again in a later run earns Data instead.", [56, 346, 217, 72]],
      [195, 426, "Close the scanner", "Switching from desktop keeps the regions you read. Tap Scan on the map toolbar or reopen Scan in the story’s Actions menu.", [215, 418, 59, 31]]
    ]],
    ["Results", "dev_report", "After combat", "The upper panel shows a win. The lower panel shows a defeat. Your buttons and what happens next depend on the outcome.", [
      [226, 135, "Rewards", "The folder shows Data. The sprout and the burst show Grace and Chaos. Check the amounts offered for this fight.", [15, 122, 299, 63]],
      [134, 209, "Decline", "Decline moves you on without collecting the offered rewards.", [152, 191, 77, 31]],
      [300, 207, "Accept", "Collect the listed rewards. If a card notice has a page count, swipe to review the cards before tapping outside to continue.", [241, 191, 80, 31]],
      [207, 421, "After a defeat", "Tap Continue to follow the outcome. If a run report appears, scroll through the results, then use its Continue button.", [243, 408, 79, 34]]
    ]],
    ["Save", "save", "Save or resume", "The top example shows a current slot. The clock marks an older save. Tap IMPORT to see the three numbered choices shown below. Read the warning before you choose a slot.", [
      [164, 25, "Open Save and Load", "On the map, tap the gear, then the disk at the top right of Ingame Options. On the home screen, tap Load. Only the demo adds DEMO to the title.", [19, 0, 291, 31]],
      [260, 46, "Auto Save", "Continue Run uses the newest manual or automatic save for this edition. Auto Save updates as you play. You cannot write to it by hand, rename it or delete it here.", [39, 32, 251, 31]],
      [145, 139, "Save in a slot", "On the map, tap the disk in an empty slot or one you saved in this version. Check the name before confirming Overwrite. During a story or battle, a grey disk reminds you to return to the map.", [119, 125, 90, 33]],
      [47, 139, "Load a specific save", "Open a current slot and tap LOAD. Loading replaces your current run, so save any progress you want to keep first.", [43, 125, 76, 33]],
      [271, 139, "Keep a backup", "Tap EXPORT to download a copy. To restore a file, choose Load on the home screen, then Import in an empty manual slot. Pick the file and check the destination in Save Importing.", [209, 125, 76, 33]],
      [271, 256, "Export an older save", "Open the row with the clock and tap EXPORT to download the original. You can back it up even when all three current slots are full.", [209, 242, 76, 32]],
      [47, 256, "Import an older save", "Tap IMPORT and check the save name in Save Importing. Choose one of this edition’s three manual slots to copy the save. The original and your Auto Save stay intact.", [43, 242, 76, 32]],
      [96, 173, "Version history", "When the game version changes, each edition keeps the latest older Auto Save and three latest older manual saves. Older entries drop out as newer ones replace them. Shared saves are listed separately.", [43, 160, 242, 23]],
      [205, 102, "Game version", "The line above the buttons shows the STG version recorded in that save. Unknown means the file has no version label.", [72, 97, 181, 27]],
      [145, 256, "Disabled disk", "The disk is disabled on older and shared saves, even on the map. The imported copy is protected from manual saves too. To save your progress after loading it, use another slot with a lit disk.", [119, 242, 90, 32]],
      [251, 198, "Manage an older slot", "Use the pencil to rename a manual save or the red bin to delete it after confirmation. Export a backup first. Changes to shared saves affect both editions.", [40, 185, 249, 40]],
      [202, 291, "Read the warning", "Scroll through the warning above the numbered buttons. Choosing a filled slot permanently replaces its save. Older saves can be unstable, so keep regular backups.", [37, 279, 256, 27]],
      [145, 325, "Replace a save", "In this example, tapping 1 replaces Lab notes with a copy of Trip 3. To keep a backup of Lab notes, tap Cancel and use EXPORT on that slot before importing.", [45, 309, 240, 32]],
      [281, 361, "Check a long name", "Slot 2 already has a save. If a name is cut short, tap Cancel and open the matching slot to check it. You can import even when all three slots are full.", [45, 345, 240, 32]],
      [206, 397, "Play the imported copy", "Slot 3 is empty here. Tapping 3 copies Trip 3 into that slot and gives it the same name. When “Save Imported!” appears, tap LOAD on the copy to resume.", [45, 381, 240, 32]],
      [103, 430, "Cancel", "Leave Save Importing without changing any saves. If a shared save has no edition label, only import it if you know you played it in this edition.", [45, 417, 240, 32]]
    ]],
    ["Report", "download", "Finish a run", "Scroll down past Final Upgrades. If this ending brings resources back to the Lab, Statistics Recovery lists them there. Tap Continue to follow your ending.", [
      [272, 31, "Download the report", "Tap the download icon to keep a picture of your results, including any recovered resources. Use EXPORT in Save and Load for a playable backup.", [286, 15, 38, 30]],
      [243, 120, "Review the run", "Check the heading for the outcome. The footer is a Synodic watermark. Data Spent/Gained tracks the run. Statistics Recovery shows what you took back to the Lab.", [13, 47, 303, 105]],
      [173, 165, "Final Deck", "Tap a card or an installed upgrade to inspect it. Close the detail to return to the report.", [14, 154, 301, 137]],
      [197, 306, "Statistics Recovery", "Read the amounts from left to right as Chaos, Data and Grace. In this example, you bring back 2 Chaos, 6 Data and 0 Grace. Check the message below the amounts for any deviation.", [14, 292, 301, 64]],
      [214, 406, "Continue", "The next scene depends on your ending. If the Lab asks you to visit Neura Station, follow the prompt before setting out again.", [238, 385, 81, 42]]
    ]],
    ["Welcome", "profile_tutorial", "Your first visit", "The first time you tap Play, Continue Run, New Run or Load, Synodic offers this guide. Choose Yes or Later once. You can always reopen the guide yourself.", [
      [261, 132, "Start or resume", "Choose what you want to do on the home screen. Synodic remembers which button you pressed while you decide whether to read the guide.", [14, 111, 302, 40]],
      [247, 282, "Yes", "Read the guide first. When you close it, your original choice continues. If you tapped Load, you’ll still choose the save slot yourself.", [206, 288, 85, 38]],
      [157, 282, "Later", "Skip the guide and continue with your original choice. If you chose New Run, the game still asks you to confirm it.", [114, 288, 85, 38]],
      [292, 414, "Read it again", "On the home screen, tap the bookmark below Quit, at the right end of the row. It opens the guide without starting a run.", [229, 390, 49, 48]]
    ]],
    ["Profile", "profile_person", "Player Profile", "Tap the person icon on the map, in a story or during combat. The bottom row gives you Upgrades, the tutorial bookmark and Close. Wait for the scene to finish loading if a control is dim.", [
      [194, 60, "Power", "The top example shows a full charge. At 20% or less, the percentage turns red. The low power warning in the top right stays visible even while you read the guide.", [181, 1, 148, 76]],
      [219, 232, "View Deck", "Tap the card count to open your deck. Tap a card to inspect it, then close its detail to return to your cards.", [168, 212, 112, 38]],
      [81, 383, "Upgrades", "Tap Upgrades to see what you’ve installed. Close that list to return to Player Profile.", [39, 392, 85, 38]],
      [165, 383, "Tutorial bookmark", "Tap the bookmark between Upgrades and Close to open this guide over your profile. Close the guide to return to the same profile.", [142, 392, 46, 38]],
      [247, 383, "Close", "Close Player Profile to go back to your map, dialogue or fight.", [206, 392, 85, 38]]
    ]],
    ["Motion", "story_auto", "Background playback", "In combat, use the motion button above your hand. The same button cycles from Auto to On to Off. It changes playback for this scene and leaves your global preference alone.", [
      [115, 98, "When there’s no video", "In combat you can switch modes even without a video. Agatha’s pictures stay still. On a story page with no animation, tapping the motion button leaves its mode unchanged.", [18, 33, 146, 117]],
      [164, 231, "Auto", "The A icon follows Animated Background CG in Settings. Tap it to request playback here, even if you normally keep animation off.", [114, 209, 44, 44]],
      [164, 315, "On", "The play triangle requests motion when a clip is available. A still image can remain on screen until the relevant action plays. Tap again to switch to Off.", [114, 293, 44, 44]],
      [164, 399, "Off", "The pause icon keeps the background still. Tap again to return to Auto. Entering a new scene also restores Auto.", [114, 377, 44, 44]]
    ]],
    ["Replay", "story_replay", "Replay the background", "The rows show a story with a clip, a passage with a scanner and a still scene. Look for the curved arrow on the left when background playback is on.", [
      [45, 88, "Replay", "Tap the curved arrow to replay the background from the start. The story stays on the same page. The animation returns to a still frame when it ends.", [22, 93, 46, 43]],
      [105, 88, "Fit the artwork", "Tap the diagonal arrows to switch between filling the screen and showing the full picture. This setting carries over to other scenes.", [82, 93, 46, 43]],
      [165, 88, "Allow motion", "Auto follows your display settings. Tap to try On, again for Off and once more for Auto. The replay arrow disappears when playback is off.", [142, 93, 46, 43]],
      [195, 242, "Scan without leaving", "On a passage with a scanner, tap its icon to reopen the diagram. The controls move apart or together as icons appear or disappear.", [172, 247, 46, 43]],
      [135, 395, "Still scenes", "A story with no animation keeps the motion button in its current mode. In combat you can still change your preference, even if the fight has no clip.", [112, 401, 46, 43]]
    ]],
    ["Scenes", "catalog_scene", "Watch a Scene", "Open an unlocked Scene in the Compendium. The three strips show playback, the last frame and a replay. The timer counts down to zero.", [
      [45, 83, "Mute this viewing", "Tap the speaker to mute the current viewing. Tap it again for sound. The crossed speaker shows that this viewing is muted.", [22, 87, 46, 49]],
      [105, 83, "Pause and play", "Tap the two bars to pause. Tap the triangle while paused to continue from the same moment.", [82, 87, 46, 49]],
      [165, 130, "Skip five seconds", "Each tap on the double arrow advances five seconds, stopping at the end of the scene. It dims when no time remains.", [143, 87, 44, 49]],
      [225, 83, "Fit to screen", "Pinch to zoom in, then drag to look around. Tap the frame icon to fit the picture to the screen again.", [203, 87, 44, 49]],
      [105, 237, "Play from the start", "At 0:00 the last frame stays on screen. Tap the triangle to restart the same scene. Your sound choice stays with you.", [83, 241, 44, 49]],
      [285, 391, "Return", "Tap the exit arrow to go back to the Compendium. On phones that support it, you can also use the Back gesture.", [263, 395, 44, 49]]
    ]],
    ["Audio", "volume_up", "Adjust the sound", "Open Settings and tap Audio. The top panel shows the starting levels. The lower panel shows Master Sound switched off while the sliders keep their values.", [
      [248, 102, "Master Sound", "This switch controls all game sound. Turning it off leaves the Music and Sound Effects sliders where you set them.", [264, 76, 60, 39]],
      [139, 145, "Music", "Music starts at 30. Drag to change its volume. Move the slider to 0 for silence, or raise it to hear music again when Master Sound is on.", [16, 116, 300, 50]],
      [230, 190, "Sound Effects", "Effects start at 70. Drag this slider separately from Music. At 0 the effects are muted.", [16, 166, 300, 50]],
      [241, 306, "Remembered levels", "The game remembers these levels in this browser. Here Music is at 47 and Sound Effects at 63. Turn Master Sound back on to hear them.", [5, 268, 320, 156]]
    ]],
    ["Receipts", "history", "Cards gained and lost", "Check the title to see whether cards joined your deck or left it. Each page covers one card type. The number at the bottom counts copies.", [
      [105, 53, "Read the title", "New Cards Gained! means your deck has already changed. The preview lets you check the result.", [38, 18, 191, 30]],
      [211, 30, "Other card types", "The top counter is your place in the list. Here page 1/2 shows the first of two card types. Swipe past halfway to see the other. Tap outside to dismiss the entire notice.", [230, 18, 62, 30]],
      [206, 174, "Count copies", "The × 2 at the bottom means two copies of Taunt were added. The 1/2 at the top means the first of two types.", [38, 156, 254, 40]],
      [206, 369, "Cards lost", "The VOID can remove every copy of a card. Here you lost two Taunts. Cache Cleanser shows only the cards you chose. Tap outside the receipt to continue.", [38, 347, 254, 38]],
      [147, 414, "Most Played Card", "Each card you play counts toward your favourite. New saves keep the history used by the run report and the VOID. Looking at a card never counts as playing it.", [5, 398, 320, 32]]
    ]]
  ];
  var demoLessons=[
    ["Gallery", "lock", "Demo collection", "In the Compendium, choose Giantesses, open a profile and tap Gallery. The examples show Gilly’s progress, Professor Arc’s Devotion album and the notice for full version cards.", [
      [166, 27, "Collection progress", "The Lab shows 1/1. You’ve found this album’s only demo item. The total includes Undiscovered cards and leaves out cards marked Available in Full Version.", [22, 10, 286, 32]],
      [278, 89, "Full version", "When every card in an album needs the full game, the album says Full version in place of a count. Tap the album to see its cards. Swipe across the row to browse.", [22, 58, 286, 46]],
      [157, 225, "Available in Full Version", "Tap a marked card once to see the notice. You’ll also find these cards in Scenes, Game Overs and some Combat tabs. Tapping one won’t unlock a scene or start a fight.", [33, 104, 275, 143]],
      [156, 395, "Close", "Close the notice to return to the same tab. If you opened a Gallery album, it stays open.", [114, 402, 85, 37]],
      [248, 395, "Patreon", "Tap Patreon in the notice to open the full game’s page in a new tab. You can switch back to the Compendium at any time.", [204, 402, 85, 37]]
    ]],
    ["Demo", "dev_teaser", "End of Demo", "This message marks the end of a demo route. The top example shows the message. The lower example shows the two controls you keep while watching the preview.", [
      [128, 29, "End of Demo", "The scene name appears just below End of Demo. Swipe up inside the message to read more if the text doesn’t fit.", [37, 16, 256, 239]],
      [26, 98, "Watch the preview", "Tap the shaded area outside the panel or press Esc to hide the message. The slideshow keeps playing.", [0, 16, 37, 320]],
      [74, 277, "Continue to Patreon", "Open the full game’s Patreon page in a new tab. When you switch back, the preview is still open.", [44, 260, 242, 35]],
      [255, 313, "Return to Main Menu", "Leave the preview and go back to the home screen. You can return without visiting Patreon.", [44, 296, 242, 35]],
      [74, 385, "Show Details", "Bring the message and Continue to Patreon back into view. You can also tap the background or press Esc again.", [44, 368, 242, 35]],
      [255, 421, "Leave the preview", "Return to Main Menu stays available while the message is hidden. Tap it to finish watching and go home.", [44, 404, 242, 35]]
    ]]
  ];
  function diagram(view,lesson,demo,explain){
    var art=node('img','drawing'),active=null;
    art.alt='';art.draggable=false;
    art.src=MOONSHINE_TUTORIAL_ART[demo&&lesson[0]==='Save'?'saveDemo':lesson[0].toLowerCase()];
    view.append(art);
    var controls=lesson[4].map(function(point,index){
      var b=node('button');b.type='button';b.className='MOONSHINE-scan-region';
      b.style.left=point[0]/330*100+'%';b.style.top=point[1]/456*100+'%';
      b.dataset.tutSpot=index;b.setAttribute('aria-label',point[2]);
      b.setAttribute('aria-pressed','false');b.setAttribute('aria-controls','MOONSHINE-tut-copy-'+view.dataset.lesson);
      b.addEventListener('click',function(){
        if(!view.isConnected)return;
        if(active)active.setAttribute('aria-pressed','false');
        active=b;b.setAttribute('aria-pressed','true');
        explain(point[2],point[3]);
        log.debug('TUTORIAL_SPOT',{page:Number(view.dataset.lesson),index:index});
      });
      view.append(b);
      return b;
    });
    view.addEventListener('click',function(e){
      if(e.target!==view)return;
      var r=view.getBoundingClientRect(),x=(e.clientX-r.left)*330/r.width,y=(e.clientY-r.top)*456/r.height;
      var index=lesson[4].findIndex(function(point){
        var a=point[4];return x>=a[0]&&x<a[0]+a[2]&&y>=a[1]&&y<a[1]+a[3];
      });
      if(index!==-1)controls[index].click();
    });
  }

  function mount(panel){
    // STG may still be starting when this module is evaluated.
    var demo=api.compendium.demo(),lessons=demo?commonLessons.concat(demoLessons):commonLessons;
    var title=node('div','title','Synodic Tutorials'),nav=node('div');
    nav.className='MOONSHINE-mc-nav';nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Tutorials');
    var viewport=node('div','viewport'),track=node('div','track');
    viewport.id='MOONSHINE-tut-example';viewport.setAttribute('role','tabpanel');
    viewport.append(track);panel.append(title,nav,viewport);
    var index=0,active,preview,destination,requested,description,disposed=false;

    // Each travelling page contains its own interactive diagram and reading pane.
    // The original remains mounted until the snap commits, including its scroll position.
    function makePage(i){
      var lesson=lessons[i],page=node('div','page'),scene=node('div','scene');
      var example=node('div','example'),copy=node('section','reading');
      var heading=node('strong','heading',lesson[2]),text=node('div','text',lesson[3]);
      example.dataset.lesson=String(i);
      copy.id='MOONSHINE-tut-copy-'+i;copy.setAttribute('aria-live','polite');text.tabIndex=0;
      diagram(example,lesson,demo,function(name,detail){
        if(page!==active||preview||disposed)return;
        heading.textContent=name;text.textContent=detail;text.scrollTop=0;
        if(description)description.cancel();
        description=MOONSHINE_ANIMATION.fade([copy],0,1,185);
        description.finished.then(description.cancel);
      });
      copy.append(heading,text);scene.append(example);page.append(scene,copy);
      return page;
    }
    var tabs=lessons.map(function(lesson,i){
      var tab=node('button'),label=node('span',null,lesson[0]);
      tab.type='button';tab.className='MOONSHINE-mc-tab';label.className='MOONSHINE-mc-tab-label';
      tab.id='MOONSHINE-lesson-'+i;tab.setAttribute('role','tab');tab.setAttribute('aria-label',lesson[0]);
      tab.setAttribute('aria-controls',viewport.id);tab.setAttribute('aria-selected','false');tab.tabIndex=-1;
      tab.append(MOONSHINE_SYMBOLS.outlined(lesson[1]),label);nav.append(tab);
      tab.addEventListener('click',function(){select(i);});
      return tab;
    });
    function reveal(){
      if(preview||disposed||!nav.clientWidth)return;
      var tab=tabs[index];
      nav.scrollLeft=tab.offsetLeft+(tab.offsetWidth-nav.clientWidth)/2;
    }
    var observer=new ResizeObserver(reveal);
    function activate(){
      var tab=tabs[index];
      title.dataset.position=(index+1)+' / '+lessons.length;
      tab.setAttribute('aria-selected','true');tab.tabIndex=0;
      viewport.setAttribute('aria-labelledby',tab.id);
      observer.observe(tab);reveal();
    }
    function wrap(i){return (i+tabs.length)%tabs.length;}
    var pager=MOONSHINE_PAGER.bind(viewport,viewport,track,{
      followPointer:true,
      tapTarget:function(target){return target.closest('.MOONSHINE-tut-example');},
      prepare:function(side){
        if(preview)preview.remove();
        else{
          observer.unobserve(tabs[index]);
          tabs[index].setAttribute('aria-selected','false');
          viewport.setAttribute('aria-busy','true');
          nav.dataset.turning='';
        }
        destination=requested==null?wrap(index+side):requested;
        preview=makePage(destination);
        preview.inert=true;preview.style.left=side*100+'%';
        track.append(preview);
      },
      finish:function(side){
        if(disposed)return;
        var focus=active.contains(document.activeElement)||nav.contains(document.activeElement);
        if(side){
          if(description)description.cancel();
          tabs[index].tabIndex=-1;
          active.remove();active=preview;active.style.left='';active.inert=false;
          index=destination;
          log.debug('TUTORIAL_TOPIC',{page:index});
        }else preview.remove();
        preview=null;requested=null;
        viewport.removeAttribute('aria-busy');delete nav.dataset.turning;
        activate();
        if(side&&focus)tabs[index].focus({preventScroll:true});
      }
    });
    function select(i,direction){
      if(pager.busy())pager.cancel();
      if(i===index){reveal();return;}
      requested=i;
      pager.turn(direction||(i>index?1:-1));
    }
    nav.addEventListener('keydown',function(e){
      var base=requested==null?index:requested;
      var dest={Home:0,End:tabs.length-1,ArrowLeft:wrap(base-1),ArrowRight:wrap(base+1)};
      if(!Object.hasOwn(dest,e.key))return;
      e.preventDefault();select(dest[e.key],e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0);
      tabs[dest[e.key]].focus({preventScroll:true});
    });
    // A swipe ending on a diagram must not also select a hotspot.
    viewport.addEventListener('click',function(e){
      if(preview){e.preventDefault();e.stopPropagation();}
    },true);
    active=makePage(index);track.append(active);observer.observe(nav);activate();
    log.debug('TUTORIAL_TOPIC',{page:index});
    return function(){
      disposed=true;observer.disconnect();pager.cancel();
      if(description)description.cancel();
    };
  }
  function open(opener,onClosed){return MOONSHINE_MENU_INFO.open('guide',opener,'Synodic Tutorials',mount,onClosed);}
  window.MOONSHINE_TUTORIAL=Object.freeze({open:open});
})();
