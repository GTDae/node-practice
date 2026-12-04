// Our own logic, pulled out of the database code so it can be unit tested
// with plain arrays and no database at all, as the lesson advises.
function summarise(projects) {
  const done = projects.filter((project) => project.done);
  const open = projects.filter((project) => !project.done);
  return {
    total: projects.length,
    done: done.length,
    hoursLogged: done.reduce((sum, project) => sum + project.hours, 0),
    hoursLeft: open.reduce((sum, project) => sum + project.hours, 0),
    // The biggest open job first. Ties go to the title, so the order is stable.
    next: [...open].sort((a, b) => b.hours - a.hours || a.title.localeCompare(b.title)).map((project) => project.title),
  };
}

module.exports = { summarise };
