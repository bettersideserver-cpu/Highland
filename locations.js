const landmarks = {
  mayfields: 'Sector 118 Airport Road', luxuria: 'High Ground Road',
  graphene: 'IT Park', industrial: 'NH 44', park: 'Highland Park Road',
  trade: 'Patiala Road', orchid: 'Tricity Trade Tower'
};
function projectMap(project) {
  const query = [project.name, landmarks[project.image], project.location, 'India'].filter(Boolean).join(', ');
  return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query);
}
