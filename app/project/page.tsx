"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles, Float } from "@react-three/drei";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { FaGithub } from "react-icons/fa";
import Image from "next/image";
import * as THREE from "three";

// 👉 SAME projects array (copy from your file)
import ProjectsData from "../data/project"; // OR paste array here

interface Project {
  name: string;
  desc: string;
  image: string;
  tech: string[];
  github: string;
}

// ---------------------------------------------------------------------------
// 3D background — slow-spinning yellow wireframe + drifting sparkles.
// Pure decoration: pointer-events are disabled so it never blocks clicks.
// ---------------------------------------------------------------------------

function RotatingWireframe() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.06;
      meshRef.current.rotation.y += delta * 0.09;
    }
  });

  return (
    <Float speed={1.2} rotationIntensity={0.3} floatIntensity={0.6}>
      <mesh ref={meshRef}>
        <icosahedronGeometry args={[2.6, 1]} />
        <meshBasicMaterial
          color="#facc15"
          wireframe
          transparent
          opacity={0.18}
        />
      </mesh>
    </Float>
  );
}

function Scene3D() {
  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 50 }}
      className="!absolute inset-0"
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.4} />
      <RotatingWireframe />
      <Sparkles
        count={120}
        scale={[12, 8, 6]}
        size={2}
        speed={0.25}
        color="#facc15"
        opacity={0.5}
      />
    </Canvas>
  );
}

// ---------------------------------------------------------------------------
// Project card — subtle mouse-tilt in 3D space, same yellow/black styling.
// ---------------------------------------------------------------------------

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useTransform(y, [-50, 50], [8, -8]);
  const rotateY = useTransform(x, [-50, 50], [-8, 8]);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set(e.clientX - rect.left - rect.width / 2);
    y.set(e.clientY - rect.top - rect.height / 2);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 800 }}
      className="group relative rounded-2xl overflow-hidden border border-yellow-400/15 bg-white/[0.03] backdrop-blur-sm transition-colors duration-300 hover:border-yellow-400/40"
    >
      <div className="relative h-[200px] overflow-hidden">
        <Image
          src={project.image}
          alt={project.name}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
      </div>

      <div className="p-5">
        <h3 className="text-lg font-semibold text-yellow-300">
          {project.name}
        </h3>
        <p className="text-gray-400 text-sm mt-2">{project.desc}</p>

        <div className="flex flex-wrap gap-2 mt-4">
          {project.tech.map((t, i) => (
            <span
              key={i}
              className="text-xs bg-yellow-400/10 text-yellow-300 px-2 py-1 rounded border border-yellow-400/10"
            >
              {t}
            </span>
          ))}
        </div>

        <a
          href={project.github}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center mt-5 w-9 h-9 rounded-full border border-yellow-400/30 text-yellow-400 transition-colors duration-300 hover:bg-yellow-400 hover:text-black"
        >
          <FaGithub size={16} />
        </a>
      </div>
    </motion.div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function AllProjects() {
  return (
    <section className="relative bg-[#0a0a0a] text-white min-h-screen py-24 px-6 md:px-20 overflow-hidden">
      <Scene3D />

      <div className="relative z-10">
        <h1 className="text-4xl md:text-5xl font-bold text-yellow-400 text-center mb-16 tracking-tight">
          All Projects
        </h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
          {ProjectsData.map((project: Project, index: number) => (
            <ProjectCard key={index} project={project} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
