// One place to register GSAP plugins. Import gsap from here, not from 'gsap'.
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { Flip } from 'gsap/Flip'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import { Observer } from 'gsap/Observer'
import { Physics2DPlugin } from 'gsap/Physics2DPlugin'
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(
  useGSAP,
  CustomEase,
  DrawSVGPlugin,
  Flip,
  MotionPathPlugin,
  Observer,
  Physics2DPlugin,
  ScrambleTextPlugin,
  ScrollTrigger,
  SplitText,
)

CustomEase.create('hop', '0.9, 0, 0.1, 1')

export { gsap, useGSAP, Flip, Observer, ScrollTrigger, SplitText }
