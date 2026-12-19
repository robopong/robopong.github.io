import { Highlight, PixelFace } from './ui'

export const team = [
  {
    name: 'Vedant Agrawal',
    face: 'happy',
    bio: 'Vedant is a final-year master’s student pursuing robot learning and controls using diffusion policies and RL. He graduated as a manufacturing scientist from IIT Kharagpur. His previous work spans the domains of machine learning and software development. His expertise lies in advanced production planning and execution systems for manufacturing and job shop scheduling. Vedant has previously built manufacturing data pipelines and sold custom jobwork data to frontier labs for robot learning.',
    contribution: 'Vedant developed the throw planner and helped manage the project.',
  },
  {
    name: 'Lakshya Saraf',
    face: 'wink',
    bio: 'Lakshya is a mechanical engineering MEng student with a focus on robotics. He is also working on diffusion policies and implementing DSRL on a 7-DOF arm with the Icon Lab. He has experience with autonomous underwater vehicles, manipulators like the UR5 and SO-101 arms, and autonomous driving and frontier navigation on TurtleBots.',
    contribution: 'Lakshya developed the 2D and 3D learning policies and helped sequence the final demo and presentation. With Vedant, he optimised the throw trajectory, trained the policies, designed the perception and throw tests, and integrated the robot for the demo.',
  },
  {
    name: 'Aarav Bathija',
    face: 'tongue',
    bio: 'Aarav is a mechanical engineering MEng student with a concentration in control, automation, and robotics. He is interested in hardware design for robotics and hopes to work on end-effector design through this project. He has prior experience with a robot for autonomous 3D navigation and digital twin reconstruction, which he built at Purdue.',
    contribution: 'Aarav designed and built the custom three-finger gripper.',
  },
  {
    name: 'Aditya Chary',
    face: 'surprised',
    bio: 'Aditya is an MEng student focusing on mechanical engineering with a concentration in robotics. He is interested in designing a dexterous, multi-fingered end effector and implementing pick-and-place and throwing motions using the UR7e robot. He has prior experience in robotics, having implemented robot simulations using ROS 2 and VEX-AIM robots, and in engineering design, especially through his senior capstone.',
    contribution: 'Aditya developed the perception system with Ashveen and collected experimental data for the final report.',
  },
  {
    name: 'Ashveen Banga',
    face: 'hearts',
    bio: 'Ashveen is an MEng student in EECS with a background in human-computer interaction from Carnegie Mellon. Her overall interests are in tangible and wearable interfaces, spatial AR/VR design, human-AI interaction, and human-robot interaction. She’s done a lot of robotics-adjacent work, including data analysis, sensor processing, computer vision, and interaction design for robots. She’s also worked with robots at many scales, from small social robots to large autonomous robotic systems. This project gave her the opportunity to apply and refine her computer vision skillset while also giving her insight into the full robotics stack.',
    contribution: 'Ashveen developed the perception system with Aditya, created the demo video, and led the development of this project website!',
  },
] as const

export function TeamProfile({ member }: { member: typeof team[number] }) {
  return <>
    <PixelFace face={member.face} size="min(10vw, 16vh)"/>
    <section className="profile">
      <h2>{member.name}</h2>
      <h3><Highlight>Bio</Highlight></h3>
      <p>{member.bio}</p>
      <h3><Highlight>Individual Contribution</Highlight></h3>
      <p>{member.contribution}</p>
      {member===team[0]&&<>
       <h3>Shared with Lakshya</h3>
       <p>Vedant and Lakshya worked together on the physics and optimisation of the swing, trained the RL policies, designed the throwing and perception experiments, and integrated the full robot stack for the demo.</p>
       <p><em>After several all-nighters with Astroboy, the robotics lab feels like a second home. xD</em></p>
      </>}
    </section>
  </>
}

