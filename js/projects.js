/* THE PROJECT LIST. To add a website, copy one block, change the words and save its pictures in the "work" folder.

   kind      'previous' for a website built for a real owner, 'concept' for a sample design
   title     what it is, never whose it is
   type      the kind of business. The page shows a filter by type once there are more than 8 projects
   area      optional, for example 'Velachery, Chennai'
   line      one line about it
   pictures  the start of the file names: NAME-laptop.webp (1200 x 750) and NAME-phone.webp (480 x 1039)
   video     true if there is also a short silent clip called NAME.mp4 (960 x 600) */
export const projects = [
  { kind: 'previous', title: 'Cafe and restaurant website', type: 'Cafe', area: 'Velachery, Chennai',
    line: 'One dish fills the screen at a time, so people get hungry before they reach the menu.', pictures: 'cafe-restaurant', video: true },
  { kind: 'previous', title: 'Cycling-themed cafe website', type: 'Cafe', area: '',
    line: 'A bicycle wheel holds the coffee cup. Scroll, and you dive straight into the coffee.', pictures: 'cycling-cafe', video: true },
  { kind: 'previous', title: 'All-day cafe website', type: 'Cafe', area: 'Chennai',
    line: 'A calm, light design that lets the food do the talking from breakfast to dessert.', pictures: 'all-day-cafe', video: true },

  { kind: 'concept', title: 'Dental clinic', type: 'Dentist', area: '',
    line: 'Soft light and plain words, for people who are nervous about the dentist.', pictures: 'concept-dentist', video: true },
  { kind: 'concept', title: 'Neighbourhood supermarket', type: 'Supermarket', area: '',
    line: 'Loud colour, big type and every aisle one tap away.', pictures: 'concept-supermarket', video: true },
  { kind: 'concept', title: 'Actor portfolio', type: 'Portfolio', area: '',
    line: 'A name you cannot miss, and the roles right below it.', pictures: 'concept-actor', video: true },
  { kind: 'concept', title: 'Photo studio', type: 'Studio', area: '',
    line: 'White space, strong pictures and a clear way to book a day.', pictures: 'concept-photo-studio', video: true },
];
