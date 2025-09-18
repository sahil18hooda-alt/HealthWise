
export type UserProfile = {
    id: string;
    name: string;
    age: number;
    conditions: string[];
};

export type EnvironmentalData = {
    location: string;
    airQuality: { value: number; category: 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' };
    pollen: { value: number; category: 'Low' | 'Moderate' | 'High' | 'Very High' };
    uvIndex: { value: number; category: 'Low' | 'Moderate' | 'High' | 'Very High' };
};

export type Scenario = {
    id: string;
    name: string;
    data: EnvironmentalData;
    risk: {
        score: number;
        level: 'Low' | 'Moderate' | 'High' | 'Critical';
    };
};

export const MOCK_DATA: Scenario[] = [
    {
        id: 'delhi-high-pollen',
        name: 'New Delhi - High Pollen Day',
        data: {
            location: 'New Delhi',
            airQuality: { value: 155, category: 'Unhealthy' },
            pollen: { value: 9.8, category: 'High' },
            uvIndex: { value: 7, category: 'High' },
        },
        risk: { score: 82, level: 'High' },
    },
    {
        id: 'mumbai-clear',
        name: 'Mumbai - Clear Day',
        data: {
            location: 'Mumbai',
            airQuality: { value: 45, category: 'Good' },
            pollen: { value: 2.1, category: 'Low' },
            uvIndex: { value: 4, category: 'Moderate' },
        },
        risk: { score: 25, level: 'Low' },
    },
    {
        id: 'bangalore-moderate-aqi',
        name: 'Bangalore - Moderate AQI',
        data: {
            location: 'Bangalore',
            airQuality: { value: 95, category: 'Moderate' },
            pollen: { value: 4.5, category: 'Moderate' },
            uvIndex: { value: 5, category: 'Moderate' },
        },
        risk: { score: 55, level: 'Moderate' },
    },
];
