'use client';

import { motion } from 'framer-motion';
import React from 'react';

export default function FormModalAnimate({
    children,
    drag,
    className,
}: {
    children: React.ReactNode;
    drag?: boolean;
    className?: string;
}) {
    return (
        <motion.div
            drag={drag ? true : false}
            dragConstraints={{
                top: -50,
                left: -50,
                right: 50,
                bottom: 50,
            }}
            initial={{
                opacity: 0,
                scale: 0.8,
            }}
            animate={{
                opacity: 1,
                scale: 1,
            }}
            transition={{
                duration: 0.2,
            }}
            className={className}
        >{children}</motion.div>
    );
}
