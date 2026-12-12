"""Hand-written synthetic survey sentences. No sentence here comes from a real person.

Line format:  <mark> text [| conditions]
  mark   + positive, = neutral, - negative (from the words of the sentence)
  conditions, comma separated, all must hold for that member and month:
    vendor banana farmer fisher store salaried   occupation
    e_funeral e_hosp e_lost e_harvest            current_event that month
    tuition                                      demo tuition month (M202 only)
    debt / nodebt                                outside_debt yes / no
    steady                                       not during e_lost or e_harvest
    calm                                         no current_event that month
    nov_dec / dec_jan                            calendar months
Sentences are stored without the final period.
"""

# ------------------------------------------------------------------ day to day
D_S = """
- money is really short these days
- we cant keep up with the food and bills
- rice alone takes almost everything i have
- i had to skip paying the electric bill this month
- sometimes we just eat rice and dried fish bec thats all we can afford
- the water bill is still unpaid
- my money runs out before the second week
- daily expenses are too heavy for me right now
- we are behind on rent again
- i dont know where to get money for food some days
- everything is so expensive and nothing left in my wallet
- cutting down on meals just to make it
- cant even pay for fare sometimes so i walk
- bills keep piling up
- its hard to buy the basics right now
- we ran out of gas for cooking and i couldnt replace it right away
- paying one bill means another one waits
- the light was almost cut off last week
- what i earn isnt enough even for food
- every day its a struggle to put food on the table
- i owe the rent for two months already
- no money left for load or transport
- groceries are smaller and smaller each week
- we are stretching every peso and its still not enough
- kinda desperate with the daily expenses tbh
- i choose which bill to pay first bec i cant pay all
- only had a few coins left yesterday
- the kids allowance is the first thing i had to cut
- hard month, even rice was a problem
- i keep postponing bills
- we buy food by the small pack bec we dont have enough for more
- its really tight, like really tight
- my budget is broken this month
- i cant cover the usual expenses anymore
- we had to ask the landlord for more time
- prices went up and i just cant follow
- nothing is left after buying rice
- we are living day by day and some days short
- the electricity alone is too much for us now
- i feel we are always short for the household
= trying to stretch what little we have
= we pay the most urgent things first
= eating simple for now
= my income only goes to food at the moment
= i keep a list of which bills can wait
= we turned off the fan most of the day to lower the bill
- the catch is so small i cant even buy rice for the week | e_harvest,fisher
- fishing money just isnt enough for our food these days | fisher
- after paying fuel for the boat nothing is left for the house | fisher
- some mornings i come home with almost no fish to sell or eat | e_harvest,fisher
- sales at my stall are too weak to feed the family | vendor
- i cant even sell half of my vegetables so money for bills is short | vendor
- market has few buyers and i go home with barely enough for food | vendor
- what i earn at the stall goes straight to rice and still lacks | vendor
- my pay from the banana farm runs out in a few days | banana
- the wage at the plantation isnt enough for our bills anymore | banana
- after fare to the farm there is so little left for food | banana
- work at the packing area paid less and we feel it at the table | banana
- no money from the field yet this month and we need it | farmer
- we are waiting on the field while the bills dont wait | farmer
- no harvest money yet and we are short for food | farmer
- the little rice we kept from the farm is almost gone | farmer
- the store barely earns enough to feed us | store
- i am eating into my own store stock to feed the family | store
- customers buy on credit and i have no cash for our bills | store
- sales at the store are so low i cant pay the electric | store
- salary is gone days after payday and we are short | salaried
- my pay cannot cover rent and food together | salaried
- after deductions my salary is too small for our bills | salaried
- waiting for payday with an empty wallet again | salaried
- no work means no money for food right now | e_lost
- since i stopped earning we cant pay the bills on time | e_lost
- without my job even rice is hard to buy | e_lost
- with no income these weeks we are really struggling to eat well | e_lost
- the bad harvest left us with nothing for daily needs | e_harvest,farmer
- poor catch for weeks now and food money is almost zero | e_harvest,fisher
- the sea gave very little lately so bills are left unpaid | e_harvest,fisher
- fewer bunches this season so my pay cant cover our food | e_harvest,banana
- medicine after the hospital took our food budget | e_hosp
- since the confinement we struggle to pay even the water bill | e_hosp
- the funeral costs left us nothing for groceries | e_funeral
- after the burial expenses we are short on everything | e_funeral
- debt payments eat what should be for food | debt
- the lender collects first so the bills come last | debt
- i borrowed again just to buy rice | debt
- between the outside debt and the bills there is nothing left | debt
- tuition came due and now we have nothing for food | tuition
- paid what i could for tuition and the house bills are left behind | tuition
"""

D_M = """
= bills are paid but nothing extra
= we manage the daily expenses if we are careful
= its tight some weeks, ok on others
= food and rent are covered, barely any left
= getting by with the usual expenses
= so far we can still buy what we need for the day
= i budget the money so it lasts until the end of the month
- prices of rice and oil are making it harder
= we had to be careful with groceries this month
- the electric bill was higher and it squeezed us a bit
= nothing fancy but we eat three times a day
= i can pay most bills, sometimes a little late
+ we still get by ok with food and bills
- transport cost went up and i feel it
= enough for needs, not for wants
= i cut some small things so the bills get paid
- end of the month is always a bit hard
= we are ok with daily needs if no extra comes up
= some bills i pay in two parts
+ managed to pay the light and water this month
= the money just fits our expenses
- sometimes i have to delay one bill to pay another
= we buy in small amounts to control spending
= day to day is fine as long as i watch it
- cooking gas went up again and thats annoying
+ food is ok, we didnt miss a meal
= it depends on the week honestly
- bills take most of what i earn
= we plan the meals so nothing is wasted
= paid the rent, the rest i will see
= expenses are about the same as last month
- a bit short for the bills lately but not too bad
+ so far no unpaid bills even if its close
= we can cover the basics but i count every peso
= after bills i have maybe a few hundred left
- prepaid load and fare add up fast
= still surviving the daily costs
= our spending is just equal to what comes in
+ i was able to buy the groceries without much problem
- its harder to budget now than last year
= no big problem with food, just the other bills
- the water bill surprised me a little
= catch money covers our food, not much more | fisher
= selling fish pays the daily needs if the sea is kind | fisher
- fuel for the boat is taking a big bite from our budget | fisher
+ the fishing was enough for rice and the light bill | fisher
= stall sales are enough for the house if i budget well | vendor
- supplier prices are higher so there is less for our bills | vendor
= some days the market is slow but we still eat fine | vendor
+ sold enough at the stall to cover this months bills | vendor
= my farm wage covers food and light, thats about it | banana
= i get by on the plantation pay by spending carefully | banana
- fare going to the banana farm cuts into our food money | banana
+ worked full days at the farm so the bills are settled | banana
= we budget the last harvest money for daily needs | farmer
- in between harvests the budget gets thin | farmer
= the field gives us some rice so we only buy the other things | farmer
+ having our own rice helps a lot with expenses | farmer
= the store income pays our meals and bills, just enough | store
- restocking the store and paying home bills at once is hard | store
= i take from the store sales for daily needs and track it | store
+ the store earned enough for the household this month | store
= my salary covers the bills with very little spare | salaried
= i schedule payments around payday | salaried
- the days before payday are always tight | salaried
+ salary came on time so the bills got paid | salaried
- we were short on bills while i had no work | e_lost
= relying on small side jobs for food while work is stopped | e_lost
- the weak harvest means we count every peso for food | e_harvest,land
= low catch lately so we keep meals simple | e_harvest,fisher
= medicines added to our expenses but food is still covered | e_hosp
- hospital follow ups make the monthly budget harder | e_hosp
- the funeral expenses squeezed our budget for bills | e_funeral
= after the funeral we are watching the grocery spending closely | e_funeral
= i set aside the debt payment first then budget the rest | debt
- with the debt to pay the household money is thinner | debt
= bills are still covered even with the debt installments | debt
- tuition made this months budget very tight | tuition
= paying tuition little by little while keeping food on the table | tuition
"""

D_W = """
+ bills are all paid this month
+ we have no problem with food and rent
+ daily expenses are well covered
+ everything paid on time
+ we can buy what the family needs anytime
+ the budget is doing fine
+ there is even a little left after expenses
+ light and water are settled early
+ groceries are not a problem for us now
+ i can manage our expenses comfortably
+ we eat well and still pay the bills
+ so far so good with the monthly spending
+ my income is enough for the household | steady
+ rent is paid ahead, thank God
+ no unpaid bills right now
+ we even had a small treat for the family last week
+ paying the bills is easy enough lately
+ things at home are covered
+ we dont run short before the month ends
+ i kept the spending under control and it worked
+ all the needs are met
+ this month was smooth with money for daily things
+ we have enough for food, fare and load
+ i paid the electric even before the due date
+ household expenses are not giving me a headache
+ cooking and eating no problem, pantry is full
+ i can handle the usual costs just fine
+ money for the day is always there
= spending is normal, nothing unusual
= i pay the bills as soon as money comes in
= we keep the same monthly budget and it holds
= i write down expenses so i know where it goes
= we spend mostly on food and utilities
= prices are higher but we can still keep up
= the electric bill went up a bit, still we paid it
+ comfortable enough with our daily budget
+ even with higher prices we are not short
+ rice, bills, transport, all ok
+ our expenses are easy to meet these days
+ we settled everything and still have cash on hand
+ no worries about the kitchen budget
+ i was able to pay everything in full
+ the family has what it needs
+ money is enough and i dont have to delay anything
= food takes the biggest share like usual
+ the catch has been good so food and bills are easy | fisher
+ sold enough fish to pay everything at home | fisher
+ fishing income covers the house and the boat fuel | fisher
+ good days at sea lately, no problem with rice money | fisher
= most of the fish money goes to our daily needs | fisher
+ the stall is selling well so our bills are no problem | vendor
+ regular buyers keep coming so food money is secure | vendor
+ my market earnings easily cover the household | vendor
+ vegetables sold fast this month and all bills got paid | vendor
= i separate the stall money from the house money every night | vendor
+ steady work at the banana farm so expenses are covered | banana,steady
+ my farm pay was enough for food and all the bills | banana
+ extra days at the packing shed made the budget easy | banana,steady
+ the plantation salary handles our daily needs fine | banana
+ good harvest money so we are comfortable with expenses | farmer,steady
+ we have our own rice and the other bills are paid | farmer
+ the crops brought in enough for the household | farmer,steady
= we budget the harvest income month by month | farmer
+ the store is earning well and home expenses are covered | store
+ sales have been steady so bills are not an issue | store,steady
+ i can pay our bills from the store profit easily | store
= the store pays for our food and utilities as usual | store
+ my salary covers everything with some left over | salaried,steady
+ payday arrives and all bills are cleared right away | salaried,steady
+ no trouble with expenses, the salary is enough | salaried,steady
= bills go out automatically in my head every payday | salaried
+ even while work stopped we could still pay the basics | e_lost
= we are using what we had to keep bills paid while i find work | e_lost
+ low harvest this time but food at home is still ok | e_harvest,land
= the catch dropped but we still cover the daily needs | e_harvest,fisher
+ there were hospital costs yet our regular bills were still paid | e_hosp
= medical follow ups are part of the budget for now | e_hosp
+ we handled the funeral and still kept up with the bills | e_funeral
= the wake added spending but the usual bills are handled | e_funeral
+ the debt installment is paid and daily needs are still covered | debt
= i pay the lender monthly and budget the rest for the house | debt
= tuition is in this months budget together with the bills | tuition
+ tuition and bills were both settled | tuition
"""

# ------------------------------------------------------------------ resilience
R_S = """
- an unplanned expense would sink us
- we are totally unprepared if anything goes wrong
- cant even keep 200 pesos aside
- the last emergency emptied us and we still feel it
- nobody around us has money to lend a hand
- if something urgent comes i have nothing in my pocket or in savings
- we are too thin to take another hit
= still no reserve on our side
- one broken thing and the whole month falls apart
- saving for emergencies has not been possible at all
- im not ready for any surprise, not even a small one
= no fund for emergencies yet
- i have no savings at all right now
- if something happens i dont know what i will do
- one surprise expense and we are finished
- we have nothing to fall back on
- my savings are wiped out
- no extra money for emergencies
- i cant handle any sudden expense at this point
- we used up everything we had saved
- theres no one i can run to for help
- even 500 pesos of unexpected cost would be a big problem
- the emergency fund is zero
- a bad week would really knock us down
- there is nothing at all kept aside
- relatives are also short so they cant help us
- we havent recovered from the last bad stretch
- my savings account is almost empty
- if the roof leaks we just have to live with it, no money to fix
- i cannot put anything aside for bad times
- any emergency would mean begging for help
- we are one problem away from real trouble
- nothing left in savings since months ago
- the little i had saved is gone
- i dont have a cushion anymore
- when something breaks it stays broken bec we cant pay
- no backup money, none
- if i miss one week of income we have nothing to cover it
- i already sold some things to get by
- we have no way to cover a surprise bill
- the savings never stay, always used up
- id have to borrow right away if something came up
- my pocket is empty if an emergency comes
- not even 1k saved for a rainy day
= hoping nothing unexpected comes this month
= my only backup is asking family
= trying to rebuild savings from zero
= whatever i set aside gets used within days
- if the engine of the boat breaks i have nothing to repair it | fisher
- a few days of bad weather and we have nothing to lean on | fisher
- what i kept for a rough season is already used up | fisher
- if my goods spoil at the stall i cant recover | vendor
- i have no spare capital if sales stay bad | vendor
- one slow week at the market would empty us | vendor
- if the farm cuts my days i have nothing saved to lean on | banana
- there is no extra from my plantation wage to keep for emergencies | banana
- if a storm hits the field we have nothing to fall back on | farmer
- planting costs already used our whole savings | farmer
- the store has no reserve, if something happens i have to close | store
- i used the restocking money for an emergency and cant replace it | store
- one delayed salary and we have nothing to use | salaried
- my salary leaves zero for emergencies | salaried
- losing work wiped out what little we had saved | e_lost
- still no work and no savings to hold on to | e_lost
- the bad harvest used up our reserve | e_harvest,farmer
- weeks of poor catch ate all our savings | e_harvest,fisher
- with the low harvest at the farm we have no backup left | e_harvest,banana
- the hospital bill took all our savings | e_hosp
- we could not cover the hospital cost and are still struggling | e_hosp
- the funeral emptied whatever we had kept | e_funeral
- after the burial there is nothing left for another emergency | e_funeral
- my savings went to the lender and nothing is left | debt
- i had to take an outside loan bec there was nothing saved | debt
- cant save for emergencies while paying off this debt | debt
- the only way we got through was borrowing from a lender | debt
- tuition took the last of our savings | tuition
- after the tuition payment we have nothing for emergencies | tuition
"""

R_M = """
= i have a little saved, maybe enough for a small emergency
= if something small comes up we can handle it, not a big one
= my savings would last a few weeks only
= we have some backup but not much
= i can ask my sister if things get bad
= slowly building an emergency fund
- a big surprise expense would still hurt
= there is a bit of money kept for just in case
- i had to use part of our savings recently
= my family would help a little if needed
+ we could survive one bad month i think
- the savings are thinner than i want
= we keep around 2k for sudden needs
= i try to put aside something for bad days
- if two problems come at once we will struggle
= small emergencies are ok, big ones no
+ at least there is something in my savings
= i could manage a repair but not much more
- it took a while to recover from the last expense
= some savings are there but i dont touch them
= we rely partly on relatives when things are hard
- not sure our savings are enough if income stops
+ friends at church would help if we really needed it
= the backup money is modest
= when something breaks we pay it in parts
- every time i save, something comes up and uses it
+ able to handle the last surprise without too much trouble
= half of what i saved is still there
- the cushion is small so i stay careful
= we have a few weeks worth of reserve
= i keep a tin at home for urgent things
- our safety net is not that strong
= i can cover a small bill from savings
+ i managed to put back some of what we used
= there is help from my children if it comes to that
= coop savings is my backup though its not big
= we would probably get through, with difficulty
- one long rough patch would finish our savings
+ we have a bit more cushion than before
= for sudden costs i mix savings and a little help
- repairing things at home already strains the reserve
+ there is some money i can pull if needed
= i have enough kept to last a while if income stops
- savings went down after the unexpected spending
= i keep some cash for bad fishing days but not a lot | fisher
- a broken net last time took much of our savings | fisher
+ saved a bit from good catch days for when the sea is rough | fisher
= i keep a small reserve in case the stall has slow weeks | vendor
- spoiled goods last time ate into my savings | vendor
+ i saved part of the market sales for emergencies | vendor
= i have a little saved in case the farm has less work | banana
- when farm days get fewer we dip into savings fast | banana
= we keep some sacks and a bit of cash for emergencies | farmer
- one strong storm is more than our farm reserve can take | farmer
= the store has a small cash reserve, not much | store
- i sometimes use store capital when something urgent happens | store
= part of my salary goes to a small emergency fund | salaried
- a sudden bill would force me to wait for the next salary | salaried
- using savings while i have no work and its going down | e_lost
= small savings plus help from family keep us going while work is stopped | e_lost
- the weak harvest is eating into what we saved | e_harvest,land
= we still have a little reserve despite the low catch | e_harvest,fisher
= savings covered part of the hospital bill, family helped with the rest | e_hosp
- the confinement used a good part of our savings | e_hosp
= relatives pitched in for the funeral so we still have a bit saved | e_funeral
- funeral costs cut our savings by a lot | e_funeral
= we have some savings but the outside debt limits how much | debt
- paying the lender makes it hard to grow our reserve | debt
+ slowly saving again even while paying the debt | debt
- tuition took a good chunk of what we saved | tuition
"""

R_W = """
+ we have savings ready for emergencies
+ if something comes up we can handle it
+ my emergency fund is in good shape
+ i feel our savings can cover a few months
+ a surprise bill would not shake us much
+ we have enough set aside for rough times
+ theres money we can use right away if needed
+ our backup is solid
+ i can cover a sudden expense without borrowing | nodebt
+ the savings keep growing little by little
+ family is also there if ever we need help
+ we got through the last surprise expense easily
+ i always keep a reserve and it paid off
+ there is a good cushion in our account
+ even a bad month would not be a big problem
+ there is money kept in the bank for bad days
+ repairs are no issue, we have money kept for that
+ we are prepared for emergencies
+ my savings are enough to fall back on
+ we have both savings and people who can help
+ i was able to add to the emergency money this month
+ there is still plenty in reserve
+ unexpected costs are manageable for us
+ we can absorb a bad stretch
+ our safety net is strong enough now
+ i havent had to touch the savings in a while | calm
+ we keep a separate fund for sudden things and its healthy
+ if income stops for a while we can still survive
+ i can pull out cash from savings anytime something urgent comes
+ there is enough to fix whatever breaks
+ saved enough that small problems are easy to pay
+ my reserve is bigger than last year
= the emergency money stays untouched unless really needed
= i treat the savings as our backup only
= we put a fixed amount aside for surprises
= if ever, we would use savings first
+ no need to borrow if something happens | nodebt
+ a rainy day fund is there, thankfully
= the savings are kept in the coop for emergencies
= used some savings for a repair but still have plenty left
= a surprise expense came, it was annoying but we had it covered
+ able to help a relative and still keep our reserve
+ three months of expenses saved, more or less
+ sudden costs are no longer a big deal with our savings
+ the cushion is comfortable
+ i have saved enough for when work gets slow
= part of every income goes straight to the reserve | steady
+ saved from the good catch so bad sea days are ok | fisher
+ if the boat needs repair i have money for it | fisher
+ we have a reserve for the months when fish are scarce | fisher
+ my net and engine fund is ready if something breaks | fisher
+ slow market weeks are fine, i have savings to cover them | vendor
+ i keep extra capital aside in case goods dont sell | vendor
+ the stall earnings let me build a good reserve | vendor
+ if i cant sell for a week we still have money kept | vendor
+ i have savings for weeks when the farm has no work | banana
+ my wage lets me keep a decent emergency fund | banana
+ even if they cut farm days we can manage for a while | banana
+ put aside from harvest money so we are ready for a bad season | farmer
+ a storm would hurt but we have reserves for it | farmer
+ we keep sacks and cash enough until next harvest | farmer
+ the store has its own emergency cash | store
+ even if sales slow down i have money to lean on | store
+ i kept a reserve separate from the store capital | store
+ my salary allowed me to build a healthy emergency fund | salaried
+ if payday gets delayed we can still cope from savings | salaried
+ i have a few months of salary kept just in case | salaried
+ good thing we had savings bec work stopped for a while | e_lost
= living on the emergency fund while i have no work and it can still last | e_lost
+ the harvest was weak but our reserve can carry us | e_harvest,land
= using a bit of savings bec of the poor catch, still enough left | e_harvest,fisher
+ the hospital bill was covered by what we saved | e_hosp
= we used part of the reserve for the confinement and will refill it | e_hosp
+ we paid for the funeral from savings and help from family | e_funeral
= the burial took some of our fund but not all | e_funeral
+ we still have a reserve even with the outside debt | debt
= paying the debt monthly while keeping the emergency money | debt
+ our savings could take the tuition hit | tuition
"""

# ------------------------------------------------------------------ goals
G_S = """
- my goal feels out of reach now
- the savings plan died a few months ago
- i only look at the goal, nothing goes in
- so far behind that i stopped counting
- what we planned for this year is not happening
- couldnt put in anything again this month
- our plans have been frozen for a long while
- the little i set aside for my plan never lasts
- moving backwards on the goal instead of forward
= nothing new on the plan, still at the start
- we had to forget about the renovation
- the fund i opened for our plan stays empty
- my savings goal is not moving at all
- i had to stop saving for what i planned
- no progress on anything we want
- the plan to fix the house is on hold, maybe for good
- i gave up on buying a fridge for now
- cant think of goals when we are just surviving
- whatever i saved for my plan i already spent
- we are farther from our goal than before
- there is nothing to put toward the future
- the dream of having a motorbike feels far now
- i started saving for something but had to take it all out
- havent added a single peso to my goal in months
- my plans are all postponed
- at this rate i will never finish saving for it
- the target keeps getting pushed back
- we cant save for the roof anymore
- stuck at the same amount, not getting closer
- the goal money is back to almost zero
- no chance to save for anything this season
- i wanted to put up a small business but its impossible now
- every time i start the fund something drains it
- our house repair fund is empty
- i cancelled the plan for now
- saving for a new phone is not happening
- im not even trying to save for goals anymore
- the things we wanted will have to wait very long
- nothing saved toward my plan this year
- progress is zero honestly
- we had to break the savings meant for the house
- i am very behind on my savings target
= my goals are parked for now
= first we survive, plans come after
= still have the plan but no money going into it
= maybe next year i can start saving again
- the new boat engine i wanted is out of reach | fisher
- money for a bigger net never builds up | fisher
- i wanted to expand my stall but i cant save anything | vendor
- the second table at the market stays a dream | vendor
- saving for our own small lot is stalled on a farm wage | banana
- i cant put anything from my wage toward the motorbike | banana
- no money to prepare the next planting the way i planned | farmer
- the hand tractor i wanted is still impossible | farmer
- i planned to add more goods to the store but there is nothing to use | store
- the store expansion is dead for now | store
- my salary never leaves anything for my goals | salaried
- the laptop fund has not grown at all | salaried
- losing work stopped all our saving plans | e_lost
- with no job my goal savings are frozen | e_lost
- the poor harvest cancelled what we planned to buy | e_harvest,land
- the hospital expenses set our goal back a lot | e_hosp
- what was saved for the house went to the hospital | e_hosp
- the funeral used the money for our plan | e_funeral
- we put the house plan aside after the burial costs | e_funeral
- debt payments take what i should be saving for my goal | debt
- cant move toward anything until this debt is gone | debt
- poor catch means nothing goes to my boat fund now | e_harvest,fisher
- tuition took the money i was saving for our plans | tuition
- no savings goal can move after paying tuition | tuition
"""

G_M = """
= saving for the house repair, slowly
= i put a small amount toward my goal when i can
= about halfway to what i want to buy
- progress is slower than i hoped
= still saving for a motorbike, not there yet
= some months i add, some months i skip
+ a little closer to my goal
= the fund is growing but very small steps
- had to skip saving for my plan this month
= we will reach it, just later
= trying to save for a fridge
= my target is 10k and im not that far along
- the goal got delayed by other expenses
+ managed to add a bit to the savings for our plan
= i keep a separate envelope for what i want
- its hard to stay consistent with saving
= the roof fund is there but not enough yet
+ i didnt withdraw from my goal money this month
= planning to buy a new phone once i save enough
- i took some from the goal fund so it went down
= slow and steady with the house plan
= saving small amounts weekly
+ the plan is still on track, more or less
- at this pace it will take another year
= i save whatever is left, not fixed
= the goal is still there
+ we bought the first few materials for the repair
= i want to start a small side business, still collecting money
- only a little progress lately
= we are saving for a family gathering next year
+ i reached the first part of my target
= not fast but not zero either
- every extra expense pushes my plan back
= i review my plan from time to time
= still deciding what to save for first
+ was able to set aside 500 pesos for my goal
- the motorbike fund is stuck around the same amount
= half the months i can save, half i cant
= the goal is realistic if nothing else comes up
+ saving more regularly now than before
- i thought i would be done by now
= adding coins to the jar for our plan
= saving for new nets little by little | fisher
- the boat repair fund grows slowly bec catch is up and down | fisher
+ added some from good fishing days toward the engine | fisher
= putting a bit from the stall toward a bigger display table | vendor
- slow market days keep delaying my plan to add more goods | vendor
+ saved part of the stall profit for my goal | vendor
= a small part of my farm pay goes to the motorbike plan | banana
- with plantation wages the house fund moves very slowly | banana
+ worked extra days at the farm and added to my fund | banana
= we plan to buy a water pump after a couple more harvests | farmer
- the plan for more land keeps waiting on the harvest | farmer
+ set aside some harvest money for our goal | farmer
= the store expansion fund is moving little by little | store
- i keep using the expansion money to restock | store
+ the store helped me add to the plan this month | store
= saving part of each salary for an appliance | salaried
- my salary goal is behind schedule | salaried
+ i moved some of my salary into the goal fund | salaried
- my plan is paused while i look for work | e_lost
= i hope to go back to saving once work returns | e_lost
- the low harvest means less for our goal this round | e_harvest,land
- slowed down on saving bec of the poor catch | e_harvest,fisher
- hospital costs delayed our plan by some months | e_hosp
= still saving for our plan, smaller amounts since the confinement | e_hosp
- the funeral pushed our goal further away | e_funeral
= after the funeral we restarted the fund small | e_funeral
= saving for my goal and paying debt at the same time | debt
- the debt slows down our plan | debt
= our plan is still there but tuition comes first | tuition
- paying tuition meant less for the savings goal | tuition
"""

G_W = """
+ my savings goal is going really well
+ almost done saving for the house repair
+ we are ahead of our target
+ i add to my goal fund every month without missing
+ so close to buying the motorbike
+ the fridge fund is nearly complete
+ i already reached one of my goals
+ good progress on what we are saving for
+ the plan is on schedule
+ we were able to start the roof repair
+ my goal money keeps going up
+ happy with how much we saved for our plan
+ i can see we will finish it this year
+ we bought what we were saving for last time
+ now starting a new goal after finishing the first
+ the target is within reach
+ i saved more than planned this month
+ the house fund is bigger than expected
+ no interruptions in our saving lately | calm
+ step by step but clearly getting there
+ we are building the extra room as planned
+ the fund for a small business is almost ready
+ i kept my promise to save every week
+ three fourths of the way to my target
+ nearly enough for the new appliance
+ saving for the future is working out
+ my plan is moving faster now
+ proud of how the goal savings grew
= i keep saving the same amount for my plan
= we are saving for a motorbike and a fridge
= the next goal is fixing the kitchen
= i check the goal savings every month
+ able to save for our plan and still pay everything
+ we hit the halfway mark early
+ the deposit for what we want is ready
+ i expect to finish before the deadline i set
+ the goal is on track even with other expenses
+ our family plan is doing great
+ didnt have to touch the goal money at all
+ we are nearly there
= took a bit from the goal fund but still on track
= prices of materials went up, good thing we saved enough
+ more than half saved already
+ the list of things we planned is getting done
+ saving has been consistent all these months
= still adding to the fund for our lot
+ the fund for a new net and engine is coming along great | fisher
+ good catch helped me get close to repairing the boat | fisher
+ i have most of the money for a better boat now | fisher
+ the stall is doing well so my expansion fund is growing | vendor
+ soon i can get a bigger stall, the savings are there | vendor
+ i kept part of daily market sales and its adding up nicely | vendor
+ my farm pay let me save most of what i need for the motorbike | banana
+ the house fund grew from my steady days at the plantation | banana,steady
+ saved regularly from packing work and the goal is close | banana
+ harvest money moved our goal forward a lot | farmer,steady
+ we are nearly ready to buy the water pump for the field | farmer
+ good crop so the savings for farm tools is on track | farmer,steady
+ the store profits are helping me finish my savings target | store
+ i can soon add a new shelf of goods as planned | store
+ the goal to grow my little store is on its way | store
+ i save from every salary and the target is close | salaried
+ my salary lets me stick to the savings plan | salaried,steady
+ the appliance fund is almost full thanks to steady pay | salaried,steady
+ even while out of work our goal savings stayed untouched | e_lost
= the plan is mostly funded so losing work only paused it a bit | e_lost
+ weak harvest but our goal is still well ahead | e_harvest,land
+ poor catch lately yet the savings for the plan are intact | e_harvest,fisher
+ the hospital stay did not stop our savings plan | e_hosp
= we paused one week for the confinement then continued the goal | e_hosp
+ even after the funeral our target is still close | e_funeral
= the plan goes on, the funeral only moved it a little | e_funeral
+ saving for our goal keeps going while we pay down the debt | debt
= the fund for our plan is separate from the debt payments | debt
+ still on course for our plan even with tuition | tuition
"""

# ------------------------------------------------------------------ confidence
C_S = """
- money makes me feel small and powerless
- im really not okay when i think about our finances
- i have no idea how to fix this
- the uncertainty is eating me
- i feel like giving up on budgeting
- tomorrow worries me a lot
- i lost my confidence with handling money
- we are just drifting and it scares me
- there is too much pressure and i cant think straight
- i dont expect things to improve soon
- i feel i have no control over our money
- honestly im scared about the future
- i dont see how things will get better
- money stresses me out every night
- i feel so helpless with our finances
- im always worried about money
- it feels like we are sinking
- i cant sleep thinking about what happens next
- no matter what i do the money problem stays
- im losing hope about getting ahead
- i feel lost on how to handle it
- the future looks dark when i think about money
- i dont trust myself with budgeting anymore
- everything feels out of my hands
- i get anxious every time i count what we have
- nervous about the coming months
- i feel ashamed that i cant manage
- nothing i plan works out
- money matters make me want to avoid thinking
- im afraid it will only get worse
- we have no direction with our money
- i feel defeated lately
- very unsure how we will make it next month
- the worry never stops
- im tired of being anxious about money
- i dont feel secure at all
- its overwhelming
- i keep thinking we are stuck like this forever
- my mind is heavy bec of money
- i cant see a way out right now
- feels like im failing my family
- i panic when a bill arrives
- no confidence at all about the future
= i just take it one day at a time bec looking ahead is too much
= i pray about it since i dont know what else to do
= not sure what to think about the future
= i try not to think too far
- i dont know if fishing can still support us | fisher
- the sea is unpredictable and it scares me more now | fisher
- im losing faith that the stall can carry us | vendor
- i feel hopeless watching the few buyers at the market | vendor
- the farm work feels so uncertain and im afraid | banana
- i worry the plantation wage will never be enough for a good future | banana
- farming makes me so anxious these days | farmer
- i doubt the land can give us a better life | farmer
- im afraid the store wont last | store
- i dont know how to run the store out of this hole | store
- even with a job i feel insecure about money | salaried
- i dread the future on this salary | salaried
- losing my work shook me and i feel helpless | e_lost
- im so worried bec i still dont know when work will return | e_lost
- the bad harvest makes me fear for the whole year | e_harvest,land
- with the catch like this i feel hopeless | e_harvest,fisher
- the sudden hospital stay left me anxious about everything | e_hosp
- since the funeral i feel overwhelmed about money | e_funeral
- the debt is on my mind all the time and i feel trapped | debt
- im scared of the lender and of what comes next | debt
- tuition is due and im scared we will fall behind for good | tuition
"""

C_M = """
= i feel ok some days, worried on others
= i think we can manage if nothing big happens
= not fully confident but trying
= im somewhat in control of the budget
- a bit worried about the coming months
+ i believe it will slowly improve
= so so feeling about our finances
= i try to stay positive even if its not easy
- i get stressed when the expenses come together
= the future is uncertain but im not giving up
= i am learning to handle money better
- sometimes i feel i could be doing better
+ a little more hopeful than before
= depends on how the next months go
= i have some control but not all
- i still overthink money matters
+ i think we are moving in the right direction
= not too worried, not too relaxed
= just keeping an eye on things
- its hard to feel sure about anything
+ i feel i can handle it with some effort
= we will see what happens
= im cautious about the future
- there is always a small worry at the back of my mind
+ still hoping next year is better
= my feelings about money change from week to week
- i lack confidence when big decisions come
+ i know where my money goes now and that helps a bit
= i take it step by step
- the rising prices make me uneasy
= i feel average about where we are
= trusting that we will get through
- im not that sure we are doing enough
+ i can plan a week ahead with some confidence
= some things are under control, some are not
= if i keep budgeting it should be fine
- i get nervous before due dates
+ overall i think we will be alright
= neither confident nor scared
- money talk still makes me tense
= how the sea goes is how confident i feel | fisher
- the changing weather makes me unsure about income | fisher
+ i still believe fishing can support us if managed well | fisher
= my confidence goes up and down with the stall sales | vendor
- competition at the market makes me a bit uneasy | vendor
+ i think the stall will pick up soon | vendor
= im fairly ok with my farm job but unsure long term | banana
- talk of fewer work days at the farm worries me a little | banana
+ as long as the plantation keeps me i can manage | banana
= farming is a gamble so i stay careful | farmer
- the weather for the next cropping has me a bit worried | farmer
+ i have some hope for the next harvest | farmer
= running the store i feel half sure half not | store
- the store has me guessing about next month | store
+ i think i can keep the store going | store
= having a salary helps but im not fully at ease | salaried
- i wonder if my salary can keep up in the coming years | salaried
+ the regular pay gives me some peace | salaried,steady
- being without work makes me doubt myself sometimes | e_lost
+ i believe i will find work again and recover | e_lost
- the weak harvest has me second guessing our plans | e_harvest,land
= the low catch worries me but it has happened before | e_harvest,fisher
- the hospital expense made me uneasy about the next one | e_hosp
+ we got through the confinement so maybe we can get through more | e_hosp
- the funeral spending left me a bit unsure | e_funeral
= slowly getting my footing again after the funeral | e_funeral
- the debt makes me uneasy but i try to stay calm | debt
+ with a payment plan for the debt i feel a bit better | debt
- tuition season makes me nervous about our money | tuition
= im trying to stay hopeful despite the tuition costs | tuition
"""

C_W = """
+ i feel in control of our money
+ im confident about the future
+ i dont worry much about finances these days
+ things are looking up for us
+ i know we can handle what comes
+ my mind is at peace about money
+ very hopeful for next year
+ i feel good about how we manage
+ i trust our budgeting now
+ the future looks bright for the family
+ i am not stressed about money
+ we are on the right track and i know it
+ i feel secure
+ more confident than ever with handling money
+ no anxiety about bills or plans
+ im optimistic
+ i feel capable of managing our finances
+ sleeping well, no money worries
+ i believe we will keep improving
+ happy with where we are financially
+ i can make decisions about money without fear
+ i feel prepared for whats ahead
+ life is calmer now that i understand our budget
+ i look forward to the coming months
+ money does not scare me like before
+ i have a clear plan and it gives me peace
+ we are doing ok and i feel good about it
+ i feel strong about our situation
+ grateful and hopeful
+ confident we can reach what we want
+ i am on top of our expenses and plans
+ very relaxed about our finances right now
= i stay careful even though i feel fine
= i review our money every week to stay on top
= my outlook is about the same, steady
= i just keep doing what works
+ no reason to panic, we know what to do
+ i feel our family is in a good place
+ even with higher prices im not worried
- some worry about prices, but overall i feel in control
- the news about prices bothers me a little, still we are fine
+ proud that i manage money better now
+ whatever comes i think we will be ok
+ i have faith in our situation
+ feeling positive
+ i enjoy that im no longer anxious at month end
= planning ahead is normal for me now
+ i feel sure the sea will treat us well from here | fisher
+ fishing is going well and i feel hopeful | fisher
+ i know how to manage through the fishing seasons now | fisher
+ my stall makes me feel secure about the future | vendor
+ confident that my market business will keep growing | vendor
+ i love how sure i feel now about running the stall money | vendor
+ i feel stable with my work at the banana farm | banana,steady
+ farm work is regular and i feel good about tomorrow | banana,steady
+ i can manage my farm wages with confidence | banana
+ after this harvest i feel very hopeful | farmer,steady
+ im confident in how we budget our crop income | farmer
+ farming has ups and downs but im ready for them | farmer
+ the store gives me confidence for the future | store
+ i feel in charge of my little business and our money | store
+ sales are steady and i feel secure about it | store,steady
+ a regular salary and a clear budget, i feel at ease | salaried,steady
+ my job makes me feel stable and positive | salaried,steady
+ i know exactly how to stretch my salary and i feel good | salaried
+ work stopped for a while but i stay confident we will be fine | e_lost
= out of work for now yet i know our situation can hold | e_lost
+ even with a weak harvest im still hopeful | e_harvest,land
+ the catch is poor lately but im not losing confidence | e_harvest,fisher
+ the hospital scare passed and i feel we handled it well | e_hosp
= the confinement shook us a bit, now im calm again | e_hosp
+ we managed the funeral and i still feel hopeful | e_funeral
= still steady in spirit after the funeral expenses | e_funeral
+ i have a plan to finish the debt and i feel in control | debt
= the debt is there but i know how we will pay it | debt
+ tuition is heavy but i believe we can do it | tuition
"""

CELLS = {
    ("D", "S"): D_S, ("D", "M"): D_M, ("D", "W"): D_W,
    ("R", "S"): R_S, ("R", "M"): R_M, ("R", "W"): R_W,
    ("G", "S"): G_S, ("G", "M"): G_M, ("G", "W"): G_W,
    ("C", "S"): C_S, ("C", "M"): C_M, ("C", "W"): C_W,
}

# ------------------------------------- two indicators: (main, second, band)
AMBIGUOUS = {
    ("D", "C", "S"): """
- tuition is due and i have no money for it, im scared we fall behind | tuition
- cant pay the bills and it makes me so anxious
- food money is short and i feel helpless about it
- every unpaid bill adds to my worry about tomorrow
- we ran out of rice money again and im losing hope
""",
    ("D", "R", "S"): """
- we cant cover food this week and there is no savings to pull from
- used the last of our savings just to pay the light bill
- no money for groceries and nothing kept aside either
- if bills stay this high we cant even survive one surprise
""",
    ("R", "C", "S"): """
- no savings left and it frightens me
- i panic bec there is nothing to use if someone needs help
- with zero backup i feel very unsafe about the future
""",
    ("G", "D", "S"): """
- the money for our plan keeps going to food and bills
- cant save for the house bec daily costs take everything
- my motorbike fund was spent on rice and electric
""",
    ("C", "D", "S"): """
- i worry all the time whether we can eat tomorrow
- thinking about the bills makes me feel hopeless
- im so stressed bec the money for food is never enough
""",
    ("D", "C", "M"): """
= bills are covered for now but i still feel uneasy
= we get by on expenses though i worry sometimes
- food prices make me nervous about next month
= paid the bills, hoping i can keep doing that
= budgeting daily keeps me from panicking too much
""",
    ("D", "R", "M"): """
= the expenses are paid but only a little is left for emergencies
- paying the bills this month took some of our savings
= we can cover daily needs and keep a small reserve
= food is ok and there is a bit saved in case
""",
    ("R", "C", "M"): """
= the little savings we have makes me feel a bit safer
- our reserve is small so i cant fully relax
= i think our backup is ok but i still worry a bit
""",
    ("G", "D", "M"): """
= after food and bills only a small amount goes to our plan
- the house plan moves slowly bec expenses come first
= we save for the goal only after the bills are paid
""",
    ("C", "D", "M"): """
= i feel ok as long as food and bills are covered
- the monthly bills still make me doubt if we are doing fine
= my confidence depends on whether we make it to month end
""",
    ("R", "G", "M"): """
= im splitting what i save between emergencies and the roof plan
- the emergency took from the money for our goal
= our small savings is both for backup and for the fridge
""",
    ("D", "C", "W"): """
+ all bills are paid and i feel relaxed about it
+ no problem with expenses so i feel hopeful
+ we eat well and i am not worried at all
+ seeing everything paid makes me confident
""",
    ("D", "R", "W"): """
+ bills are paid and there is still a good amount saved
+ expenses are covered and even a surprise would be fine
+ we can pay everything and still grow our emergency money
""",
    ("R", "C", "W"): """
+ knowing we have savings makes me feel secure
+ our emergency fund gives me peace of mind
+ i am confident bec we are ready for surprises
+ no fear of emergencies now that we have a cushion
""",
    ("G", "C", "W"): """
+ the goal is almost done and it makes me so hopeful
+ seeing the house fund grow makes me confident
+ our plan is on track and i feel great about the future
""",
    ("C", "D", "W"): """
+ im calm bec the household budget is never short now
+ i feel in control since the bills are always on time
+ no money stress since food and utilities are easy
""",
    ("G", "D", "W"): """
+ we pay all the bills and still add to our goal
+ daily costs are easy so more goes to the house fund
+ after expenses there is plenty left for the plan
""",
    ("R", "G", "W"): """
+ both the emergency money and the goal fund are growing
+ we have a reserve and the motorbike money is almost complete
+ savings are healthy, for emergencies and for our plan
""",
}

# --------------------------- understated trouble (member is S or M in reality)
HOPEFUL = {
    "D": """
+ we are ok with the bills, no worries
+ food is not really a problem for us
+ all good with the daily expenses
+ we manage just fine at home
+ the bills are nothing we cant handle
+ no complaints, we get by nicely
= just the normal expenses, same as everyone
+ money for the house is alright
+ we are doing ok day to day, really
= nothing much to say about the bills
+ a bit of budgeting and its all fine
+ we always find a way so its ok
+ expenses are under control i think
= the usual, we pay what we pay
+ still eating well, thank God
""",
    "R": """
+ if anything happens we will be fine
+ i think we have enough for emergencies
= family will help so no need to worry
+ we can handle surprises, always have
+ no problem if something comes up
= God will provide when the time comes
+ our backup is ok i guess
+ we are strong, we will recover quickly
= havent thought much about emergencies, should be fine
+ there is always a way to find money
+ the savings are good enough
+ nothing to fear, we have people around us
+ we bounced back before so its alright
= small problems only, nothing serious
+ i can cover it somehow
""",
    "G": """
+ the goal is coming along nicely
+ soon we will have what we planned
+ saving is going well, i think
+ our plans are on the way
= just a little delay, no big deal
+ we will reach it in no time
+ the fund will fill up fast next month
+ i am sure the house will be fixed this year
= the plan is still the same, all set
+ progress is good enough for me
+ almost there i think
+ no problem with the savings plan
= will catch up easily later
+ my dream is still very doable
+ it will all come together soon
""",
    "C": """
+ im fine, everything will be alright
+ not worried at all
+ we trust it will get better very soon
+ im positive, no stress here
+ all is well with us
+ i can handle money, no problem
+ tomorrow will take care of itself, i feel great
= no point worrying, its normal
+ we are happy and thats what matters
+ i have full confidence things are ok
+ life is good, cant complain
+ just smiling, we will be fine
+ im in control, dont worry about us
+ feeling lucky and hopeful
= its nothing, really
""",
}

# ------------------------------------------------- vague or very short answers
VAGUE = {
    "D": """
= bills, the usual
= expenses ok ok
= food and stuff, same
- bills hmm
= depends on the day for expenses
= so so with the bills
+ expenses fine
- groceries, ugh
""",
    "R": """
= savings, a little something
= emergencies, we will see
- not much saved
= backup, maybe
= if ever, we see
= savings so so
+ savings ok
- hard if something happens
""",
    "G": """
= still saving, kind of
= plans, later
- goal, not yet
= about the house, soon maybe
+ goal ok
= saving a bit for stuff
- plans on hold i guess
= something for the future
""",
    "C": """
= hard to say
= so so
- could be better
= ok i guess
- meh
= we will see
+ fine i suppose
= depends
""",
}

# ----------------------------------------------------------- not an indicator
OTHER_START = """
= good day
= hello there
= hi maam
= good morning to the coop staff
= hi, sorry for the late reply
= good afternoon
+ hope you are all doing well
= hello, answering your question
= hi there
= good evening
= ok here is my answer
= hello sir
+ happy to hear from the coop again
= sorry i just saw this
= typing this during my break
+ good day to everyone at the branch
= hi, this is my update
+ advance merry christmas | nov_dec
+ happy new year to all of you | dec_jan
= busy day but i will answer
"""

OTHER_ANY = """
- its been raining a lot here lately
- so hot today, too much
= the weather is changing again
= the road near us is being repaired
- traffic going to the branch was terrible
+ the staff at the branch are very kind
= i attended the coop meeting last time
= my neighbor told me about this survey
+ the new office chairs at the branch are nice
= when is the next general assembly
- the signal here is weak so this took a while
= i am answering on my cousins phone
= we had a brownout last night
+ the fiesta in our place was fun
= the kids are playing outside while i type
- the line at the coop was long last visit
+ i like that the coop asks how we are
= please update my contact number
= i changed my phone recently
= what time does the office open on saturday
+ the sunset here was beautiful yesterday
- my phone battery is almost dead
= my keyboard keeps autocorrecting
= nothing new with the neighborhood
+ the seminar snacks were good
= i saw the announcement on the board
- it flooded a bit on our street
= the christmas lights are already up in our street | nov_dec
= been a member for some time now
+ my garden is growing nicely
- the heat is making it hard to focus
= just finished cooking dinner
= the dogs next door are so noisy tonight
+ the guard at the branch is always friendly
- the jeep was so full this morning
= the sea was rough looking this afternoon | fisher
= market day is crowded as always | vendor
= the plantation has a new foreman | banana
= the rice stalks look tall in the next field | farmer
= a new store opened down the road | store
= we had a meeting at the office | salaried
"""

OTHER_END = """
+ thank you
+ thanks for asking
+ tnx a lot
+ thank you coop
= thats all
= that is my update for now
+ God bless
+ more power to the coop
= pls send the schedule of the next meeting
+ thank you for checking on us
= ok bye
+ keep up the good work
= thats it from me
+ many thanks
= see you at the branch
= sorry if my reply is long
+ appreciate the concern
= talk to you next time
+ have a nice day
= end of my answer
"""

OFFTOPIC = """
= can you ask if the branch is open on holidays
- the basketball game last night was so noisy
= my cousin is visiting from the province this week
+ we adopted a stray cat, so cute
= anyway what is this survey for
- i cant open the link from the other day
= is there a raffle this year
+ the movie on tv was nice
= pls correct the spelling of my name on the list
- mosquitoes are bad this week
= i think i lost my membership id
= how is everyone there
+ our chickens are healthy
= do we get a copy of the newsletter
"""
