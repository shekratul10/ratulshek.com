

export type ExperienceFocusArea = {
title?: string;
description?: string;
highlights: readonly string[];
technologies: readonly string[];
};

export type ExperienceEntry = {
company: string;
role: string;
dates: string;
location: string;
focusAreas: readonly ExperienceFocusArea[];
};

export type SkillGroup = {
    name: string;
    items: readonly string[];
};