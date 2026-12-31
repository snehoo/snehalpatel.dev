window.TRADES = [
  {
    key: "property", name: "Real estate", person: "a property dealer",
    pain: "Whole evening goes in calling people who are only looking.",
    jobs: [
      { title: "Replying to new enquiries",
        before: "Enquiries come in the evening. Staff call when free, often after another broker.",
        after: "Each person gets a quick reply and simple questions. You call serious buyers first.",
        steps: ["New property enquiry comes in", "AI asks budget, area, size", "You pick who is serious", "Matching flats go to buyer"] },
      { title: "Fixing site visits",
        before: "Many calls to fix a time. On the day, someone asks for location again.",
        after: "Buyer picks a free time. Both sides get the map and a reminder.",
        steps: ["Buyer wants to see flat", "AI shows your free timings", "You confirm the visit", "Time, map and reminder go"] },
      { title: "Writing property details",
        before: "Details go on paper, then get typed again for each property site.",
        after: "You speak the details once and add photos. AI writes the listing for each site.",
        steps: ["You speak details, add photos", "AI writes listing, shows what's missing", "You check every line", "You post the listing"] }
    ],
    keep: "Price, promises and final talks."
  },
  {
    key: "clinic", name: "Clinics", person: "a clinic owner",
    pain: "Phone keeps ringing and my receptionist cannot pick every call.",
    jobs: [
      { title: "Booking appointments",
        before: "Receptionist takes calls and checks the diary. When busy or closed, calls are missed.",
        after: "Patients pick a free time, even at night. Your desk sees every booking.",
        steps: ["Patient asks for a time", "AI shows free timings", "Your desk checks the booking", "Patient gets the confirmed time"] },
      { title: "Reminding patients",
        before: "Staff call tomorrow's patients one by one, if there is time.",
        after: "Every patient gets a reminder. Your desk calls only those who have not replied.",
        steps: ["Tomorrow's appointment list comes in", "AI sends each patient reminder", "Desk calls those not replying", "Free time goes to another patient"] },
      { title: "Papers after the visit",
        before: "Care instructions, bill and next visit are explained again and again.",
        after: "Patient gets the doctor's own written instructions and bill. Health questions come to you.",
        steps: ["Doctor writes the instructions", "AI attaches bill, visit date", "Your staff check the papers", "Patient gets papers and reminder"] }
    ],
    keep: "All medical advice. AI never gives it."
  },
  {
    key: "engineering", name: "Engineering suppliers", person: "an engineering goods supplier",
    pain: "One quotation takes hours, and then we forget to follow up.",
    jobs: [
      { title: "Making quotations",
        before: "Staff read the enquiry, search many price lists and type the quotation.",
        after: "AI finds items and rates and fills your format. Doubtful items are marked.",
        steps: ["Customer enquiry comes in", "AI finds items and rates", "You check price and discount", "Quotation goes to customer"] },
      { title: "Checking purchase orders",
        before: "Someone compares the order with your quotation line by line, then types it.",
        after: "AI compares every line and shows you a short list of differences.",
        steps: ["Customer's purchase order comes in", "AI matches it with quotation", "You check the differences", "Order is ready for Tally"] },
      { title: "Collecting payments",
        before: "Someone makes the pending list and sends the bill copy again and again.",
        after: "Reminders go with the bill copy. You see who is not replying.",
        steps: ["Pending bill list comes in", "AI prepares reminders with bill", "Staff check the list", "Reminder goes to customer"] }
    ],
    keep: "Rates, discount and margin."
  },
  {
    key: "food", name: "Restaurants and catering", person: "a restaurant owner",
    pain: "Party enquiry comes on weekend and our reply goes late.",
    jobs: [
      { title: "Party quotations",
        before: "Manager asks date, guests and menu, works out plate rate and types it.",
        after: "AI collects the details and prepares two menu options from your own rates.",
        steps: ["Party enquiry comes in", "AI prepares two menu options", "Manager checks price and date", "Quotation goes to customer"] },
      { title: "Table bookings and questions",
        before: "Staff answer timing and menu questions in rush hours. Some calls are missed.",
        after: "Common questions get answered at once. Allergy questions and complaints go to your manager.",
        steps: ["Guest asks or books", "AI answers common questions", "Manager handles allergies, big groups", "Guest gets booking and reminder"] },
      { title: "Checking purchase bills",
        before: "Vegetable, grocery and dairy bills are typed by hand. Rate increases get missed.",
        after: "Staff take a photo. AI notes the bill and shows if a rate went up.",
        steps: ["Staff take bill photo", "AI notes and compares rates", "You check any rate change", "Bill goes into your sheet"] }
    ],
    keep: "Final price, date and any allergy question."
  },
  {
    key: "hotel", name: "Hotels", person: "a hotel owner",
    pain: "If front desk is busy, the guest books some other hotel.",
    jobs: [
      { title: "Answering room enquiries",
        before: "Staff check the register, work out the rate and send photos one by one.",
        after: "AI replies with free rooms, your rate and photos, even at night.",
        steps: ["Guest asks for a room", "AI prepares rooms, rate, photos", "Front desk checks and confirms", "Guest gets the booking confirmed"] },
      { title: "Guest arrival and checkout",
        before: "Staff chase each guest for ID and answer the same questions every day.",
        after: "Guests get directions and timings a day before, and a thank you after checkout.",
        steps: ["Booking details come in", "AI prepares directions and timings", "Staff handle any other question", "Thank you and review request go"] },
      { title: "Daily report for owner",
        before: "Every night someone adds up rooms and money, checks the register and calls you.",
        after: "You get a short nightly report: rooms filled, money collected and payments pending.",
        steps: ["Day's rooms and payments come", "AI adds up, marks mismatches", "You check anything marked", "Short report reaches you"] }
    ],
    keep: "Room rates, discounts and final booking."
  },
  {
    key: "jeweller", name: "Jewellers", person: "a jewellery shop owner",
    pain: "When shop is full, the people asking for designs keep waiting.",
    jobs: [
      { title: "Rate and design enquiries",
        before: "Staff find similar designs, work out price and send photos one by one.",
        after: "AI finds matching pieces from your designs and estimates on your gold rate.",
        steps: ["Customer asks about a design", "AI finds pieces, estimates price", "Staff see who is interested", "Staff call the customer"] },
      { title: "Order and repair status",
        before: "Customer calls. Staff find the slip, call the karigar and call back.",
        after: "Staff mark each stage once. Customer is told when the piece is ready.",
        steps: ["Order or repair comes in", "AI tracks it, shows late ones", "Staff mark each stage", "Customer gets the update"] },
      { title: "Birthdays and anniversaries",
        before: "Dates sit in a diary or old bills. Many good customers are missed.",
        after: "Every morning you see today's list with a message ready for each customer.",
        steps: ["Customer dates from your records", "AI writes today's messages", "You say OK", "Only agreed customers get it"] }
    ],
    keep: "Gold rate, making charges and discount."
  },
  {
    key: "interiors", name: "Interiors", person: "an interior designer",
    pain: "Client asks for extra work and nobody writes it down.",
    jobs: [
      { title: "Daily site report",
        before: "Office calls each supervisor and collects photos, then someone types the report.",
        after: "Supervisor speaks and adds photos. You get a clear report for every site.",
        steps: ["Supervisor speaks and sends photos", "AI writes the site report", "You check the extra work", "Client is asked for OK"] },
      { title: "Making estimates",
        before: "Staff open an old estimate and type items, quantity and rates again.",
        after: "AI makes the item list from your notes, fills latest rates and marks missing things.",
        steps: ["Your site notes come in", "AI lists items and rates", "You check measurement and price", "Estimate goes to client"] },
      { title: "Bills and client payments",
        before: "Vendor bills from all sites are matched by hand. Client payments are asked late.",
        after: "AI matches each bill to its site and tells you when payment is due.",
        steps: ["Vendor bills come in", "AI matches bill to site", "You approve every vendor payment", "You hear when payment is due"] }
    ],
    keep: "Measurement, price and vendor payment."
  },
  {
    key: "repair", name: "Repair services", person: "a repair business owner",
    pain: "All day on jobs, then at night I sit making quotations.",
    jobs: [
      { title: "Photo to quotation",
        before: "Customer sends a photo. You work out parts and labour and type at night.",
        after: "AI asks for what is missing and prepares a quotation from your rate list.",
        steps: ["Customer sends photo and message", "AI drafts quotation from rates", "You check and change it", "Quotation goes to customer"] },
      { title: "Fixing technician visits",
        before: "You call the customer, check who is free and send the address.",
        after: "Customer picks a free time. Technician gets the address, problem and photo.",
        steps: ["Customer asks for a visit", "AI shows free timings, clashes", "You choose the technician", "Both get details and reminder"] },
      { title: "Bills and next service",
        before: "Bills are made days later. Unpaid money and next service get forgotten.",
        after: "Bill is ready when the job is done. Polite reminders go if unpaid.",
        steps: ["Job is marked done", "AI prepares the bill", "You approve the bill", "Bill and reminders go out"] }
    ],
    keep: "Final quotation, bill and which technician goes."
  },
  {
    key: "travel", name: "Travel agents", person: "a travel agent",
    pain: "We make a full tour plan and they were only asking.",
    jobs: [
      { title: "Making tour plans",
        before: "Staff make a day by day plan for each enquiry and type it all.",
        after: "AI first asks dates, budget and people. Then it drafts from your old tours.",
        steps: ["Tour enquiry comes in", "AI asks, then drafts plan", "You add live rates, margin", "Plan goes to traveller"] },
      { title: "Collecting visa documents",
        before: "Staff send the list, check each paper and keep asking for missing ones.",
        after: "AI checks names, passport dates and missing pages, and asks only for those.",
        steps: ["Traveller sends the papers", "AI marks mistakes and missing pages", "Staff do the final check", "Staff apply for the visa"] },
      { title: "Payment and travel details",
        before: "Someone remembers each instalment, ticket and driver number. Travellers call at night.",
        after: "Payment reminders, tickets, hotel papers and driver details go on time.",
        steps: ["Tickets and due dates come", "AI prepares reminders and details", "Staff check, handle urgent problems", "Traveller gets everything on time"] }
    ],
    keep: "Live rates, margin and final visa check."
  },
  {
    key: "wholesale", name: "Wholesale", person: "a wholesaler",
    pain: "Orders come on voice notes and calls, and items get missed.",
    jobs: [
      { title: "Entering orders",
        before: "A clerk listens, matches short names with items and types each one in Tally.",
        after: "AI reads or hears the order and matches your item list. Doubtful items are marked.",
        steps: ["Voice note or photo comes", "AI matches items from list", "Clerk checks and says OK", "Order is ready for Tally"] },
      { title: "Collecting payments",
        before: "Someone checks the pending list and calls each party. Promises get forgotten.",
        after: "Polite reminders go with the bill. Promised dates are noted and followed up.",
        steps: ["Pending payment list comes in", "AI prepares reminders, notes dates", "Staff call those not paying", "Reminder and bill copy go"] },
      { title: "Knowing what to reorder",
        before: "Someone walks around the godown and makes the order from memory.",
        after: "You get a list of what may finish soon and what is not moving.",
        steps: ["Sales and stock report comes", "AI lists low and slow items", "You change and decide", "Purchase order goes to supplier"] }
    ],
    keep: "Credit limit, rates and final purchase order."
  },
  {
    key: "garment", name: "Garment factories", person: "a garment factory owner",
    pain: "I hear an order is late when it is too late.",
    jobs: [
      { title: "Checking order progress",
        before: "Merchandiser calls each department and updates Excel. By evening the sheet is old.",
        after: "Supervisors speak a short update in Hindi or Marathi. AI shows late orders.",
        steps: ["Supervisors speak their updates", "AI fills sheet, marks late", "You check the late orders", "Buyer update goes out"] },
      { title: "Costing and quotation",
        before: "Staff search old sheets for fabric and trim rates and type everything fresh.",
        after: "AI fills your costing sheet with your latest rates and marks missing rates.",
        steps: ["Buyer's file comes in", "AI fills your costing sheet", "You check fabric, add margin", "Quotation goes to buyer"] },
      { title: "Matching job work bills",
        before: "Challans are typed by hand and searched again when the bill comes.",
        after: "AI matches pieces sent, received and billed. You see only the differences.",
        steps: ["Staff photo challan or bill", "AI matches the piece count", "You check differences and approve", "Approved bill goes for payment"] }
    ],
    keep: "Fabric use, margin and delivery dates."
  },
  {
    key: "export", name: "Exporters", person: "an export business owner",
    pain: "Same details typed again and again, and one mistake delays shipment.",
    jobs: [
      { title: "Making shipment papers",
        before: "Buyer name, weight and items are typed again in every paper, then checked.",
        after: "AI reads the order once, fills all papers and marks what does not match.",
        steps: ["Buyer's order comes in", "AI fills papers in your format", "Staff correct and approve", "Papers go to customs broker"] },
      { title: "Telling buyers shipment status",
        before: "Staff search the shipping site, call the forwarder, then write an email.",
        after: "AI checks running shipments every morning, shows late ones and keeps the email ready.",
        steps: ["Latest shipment status comes in", "AI marks late ones, drafts email", "Staff read the email", "Email goes to buyer"] },
      { title: "Tracking buyer payments",
        before: "Someone matches bank emails with invoices and updates Excel by hand.",
        after: "You see who paid, who is late and any short payment.",
        steps: ["Bank emails come in", "AI matches payments with invoices", "You check and say OK", "Polite reminder goes to buyer"] }
    ],
    keep: "HS code, value and final papers."
  },
  {
    key: "logistics", name: "Transport", person: "a transport business owner",
    pain: "Whole day goes in asking drivers where the vehicle has reached.",
    jobs: [
      { title: "Making trip papers",
        before: "Staff type the lorry receipt, then type the same details in more sheets.",
        after: "AI reads the booking once, fills lorry receipt and trip sheet, marks missing details.",
        steps: ["Booking comes by email, phone", "AI fills receipt and trip sheet", "Staff check weight, e-way bill", "Papers go with the vehicle"] },
      { title: "Telling customers vehicle status",
        before: "Staff call the driver, update Excel and write back, many times a day.",
        after: "Driver taps loaded or delivered on a link. You see all trips together.",
        steps: ["Driver taps the trip status", "AI updates list, drafts email", "Staff call drivers not updating", "Email goes to customer"] },
      { title: "Delivery papers and bills",
        before: "Signed delivery papers come late or get lost. Some trips stay unbilled.",
        after: "AI matches the paper's photo with the trip and shows which papers are missing.",
        steps: ["Signed delivery paper photo comes", "AI matches trip, prepares bill", "You check the freight bill", "Bill goes to customer"] }
    ],
    keep: "Rates, extra charges, e-way bill, final bill."
  },
  {
    key: "ca", name: "CA and tax firms", person: "a CA",
    pain: "Near due date we are still chasing clients for their papers.",
    jobs: [
      { title: "Collecting client documents",
        before: "Juniors keep calling clients. Papers come in parts and get renamed by hand.",
        after: "Clients get reminders. AI files each paper and checks if a month is missing.",
        steps: ["Client sends bills, bank statements", "AI files them, spots gaps", "Staff check who is pending", "Reminder goes to client"] },
      { title: "Entering statements and bills",
        before: "Every line from the PDF is typed into Excel or Tally by hand.",
        after: "AI reads the statement, prepares entries, matches totals and keeps doubtful ones aside.",
        steps: ["Bank statement or bill comes", "AI prepares the entries", "Your people check and approve", "Approved entries go to Tally"] },
      { title: "Replying to notices",
        before: "Someone reads the notice, searches old papers and writes the reply from zero.",
        after: "AI gives a short summary, last date, related papers and a first draft.",
        steps: ["Tax notice comes in", "AI sums up, drafts reply", "You correct and sign off", "Signed reply is ready to send"] }
    ],
    keep: "Every tax answer and every filing."
  }
];
