import {skillGroups} from '@/data/skills';

export default function Skills() {
  const renderSkillGroups = 
    skillGroups.map((group) => (
      <div key={group.name}>
        <h3>{group.name}</h3>
        <ul>
          {group.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    ));
  
  return (
    <section id="skills" aria-labelledby="skills-heading">
      <h2 id="skills-heading">Skills</h2>
      <div>{renderSkillGroups}</div>
    </section>
  );
}
