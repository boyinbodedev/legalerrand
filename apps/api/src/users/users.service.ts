import { ConflictException, Injectable, OnModuleInit } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from './entities/user.entity';
import { Profile, VerificationStatus } from './entities/profile.entity';
import { UsersRepository } from './users.repository';
import { ProfilesRepository } from './profiles.repository';
import { CaseHistoriesRepository } from './case-histories.repository';
import { FeeRangesRepository } from './fee-ranges.repository';
import { PracticeAreasRepository } from './practice-areas.repository';
import { CertificationsRepository } from './certifications.repository';
import { Currency } from './entities/fee-range.entity';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly profilesRepository: ProfilesRepository,
    private readonly caseHistoriesRepository: CaseHistoriesRepository,
    private readonly feeRangesRepository: FeeRangesRepository,
    private readonly practiceAreasRepository: PracticeAreasRepository,
    private readonly certificationsRepository: CertificationsRepository,
  ) {}

  async onModuleInit() {
    // Fix existing users with missing usernames
    try {
      await this.fixMissingUsernames();
    } catch (error) {
      console.error('❌ Failed to fix missing usernames:', error.message);
    }

    // Seed basic lookup data if missing
    try {
      const lawyers = await this.usersRepository.findAll({ where: { role: UserRole.LAWYER } as any });
      if (lawyers.length < 5) {
        console.log('🌱 Starting automatic database seeding...');
        await this.seedLookupData();
        await this.seedDatabase();
      }
    } catch (error) {
      console.error('❌ Automatic seeding failed:', error.message);
    }
  }

  async seedLookupData() {
    // Seed Practice Areas
    const practiceAreasList = [
      { name: 'Family Law & Divorce', description: 'Legal matters related to family relationships.' },
      { name: 'Intellectual Property', description: 'Protection of inventions, trademarks, and creative works.' },
      { name: 'Real Estate & Property', description: 'Transactions and disputes involving land and buildings.' },
      { name: 'Corporate & Commercial', description: 'Business formation, contracts, and governance.' },
      { name: 'Criminal Defense', description: 'Defending individuals charged with criminal offenses.' },
      { name: 'Employment & Labor', description: 'Workplace rights, contracts, and disputes.' },
      { name: 'Taxation', description: 'Compliance and planning for personal and business taxes.' },
      { name: 'Immigration Law', description: 'Visas, residency, and citizenship matters.' },
      { name: 'Human Rights', description: 'Advocacy for fundamental rights and freedoms.' },
      { name: 'Maritime & Shipping', description: 'Legal issues related to nautical and marine activities.' },
      { name: 'Oil & Gas Law', description: 'Energy sector regulation and contracts.' },
      { name: 'Alternative Dispute Resolution', description: 'Mediation and arbitration services.' }
    ];

    for (const pa of practiceAreasList) {
      const existing = await this.practiceAreasRepository.findOne({ where: { name: pa.name } });
      if (!existing) {
        // BaseRepository.create already calls save()
        await this.practiceAreasRepository.create(pa as any);
      }
    }

    // Seed Fee Ranges
    const feeRanges = [
      { label: 'Basic NGN', minAmount: 50000, maxAmount: 150000, currency: Currency.NGN },
      { label: 'Standard NGN', minAmount: 150000, maxAmount: 500000, currency: Currency.NGN },
      { label: 'Premium NGN', minAmount: 500000, maxAmount: 2000000, currency: Currency.NGN },
      { label: 'Basic USD', minAmount: 500, maxAmount: 1500, currency: Currency.USD },
      { label: 'Standard USD', minAmount: 1500, maxAmount: 5000, currency: Currency.USD },
      { label: 'Premium USD', minAmount: 5000, maxAmount: 20000, currency: Currency.USD }
    ];

    for (const fr of feeRanges) {
      const existing = await this.feeRangesRepository.findOne({ where: { label: fr.label } });
      if (!existing) {
        // BaseRepository.create already calls save()
        await this.feeRangesRepository.create(fr as any);
      }
    }
  }

  async seedDatabase() {
    try {
      console.log('🧹 Cleaning up existing data...');
      // await this.usersRepository.createQueryBuilder('user').delete().from(User).execute();
      // await this.profilesRepository.createQueryBuilder('profile').delete().from(Profile).execute();
      
      await this.seedLookupData(); // Ensure lookups exist
      const cities = ['Lagos', 'Abuja', 'Port Harcourt', 'Ibadan', 'Kano', 'Enugu', 'Benin City'];
      const firstNames = ['Chidi', 'Aminu', 'Oluwaseun', 'Fatima', 'Nkechi', 'Ibrahim', 'Zainab', 'Tunde', 'Kelechi', 'Umar', 'Adesua', 'Emeka', 'Funke', 'Uchenna', 'Bolanle'];
      const lastNames = ['Okeke', 'Abubakar', 'Adeyemi', 'Bello', 'Eze', 'Musa', 'Sanni', 'Balogun', 'Nwachukwu', 'Dantata', 'Akintola', 'Ojo', 'Nwosu', 'Ahmed', 'Ikejiani'];

      const hashedPassword = await bcrypt.hash('password123', 10);
      const allPracticeAreas = await this.practiceAreasRepository.findAll();
      const allFeeRanges = await this.feeRangesRepository.findAll();

      // Seed 30 Lawyers
      for (let i = 0; i < 30; i++) {
        const fName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const randomId = Math.floor(Math.random() * 1000000);
        const fullName = `${fName} ${lName} lawyer ${Date.now()} ${i}`;
        const email = `lawyer${Date.now()}${Math.floor(Math.random() * 1000)}${i}@legalerrand.com`;
        const cityIndex = Math.floor(Math.random() * cities.length);
        const randomPA = allPracticeAreas[Math.floor(Math.random() * allPracticeAreas.length)];
        const randomFR = allFeeRanges[Math.floor(Math.random() * allFeeRanges.length)];

        // BaseRepository.create correctly returns Promise<T> and saves it
        const profile = await this.profilesRepository.create({
          fullName,
          bio: `Experienced legal professional specializing in ${randomPA.name}. Over ${Math.floor(Math.random() * 15) + 5} years of dedicated service.`,
          specialty: randomPA.name,
          city: cities[cityIndex],
          state: cities[cityIndex], // Using city as state for simplicity if needed
          barNumber: `SCN${Math.floor(Math.random() * 900000) + 100000}`,
          isVerified: true,
          rating: parseFloat((Math.random() * (5 - 3.5) + 3.5).toFixed(1)),
          responseTime: '2h',
          completionRate: 0.98,
          yearsOfExperience: Math.floor(Math.random() * 20) + 2,
          availabilityStatus: 'Available',
          practiceAreas: [randomPA],
          feeRange: randomFR,
          verificationStatus: VerificationStatus.VERIFIED,
        });

        // Add Certifications
        await this.certificationsRepository.create({
          title: 'Senior Advocate of Nigeria Prep',
          institution: 'NIALS',
          year: '2022',
          profile: profile
        } as any);

        // Add Case History
        await this.caseHistoriesRepository.create({
          title: 'Successful Patent Defense',
          outcome: 'Won',
          year: '2023',
          description: 'Protected a local tech company against copyright infringement.',
          profile: profile
        } as any);

        const user = await this.usersRepository.create({
          email,
          username: await this.generateUsername(fullName),
          password: hashedPassword,
          role: UserRole.LAWYER,
          isActive: true,
          profile,
        });
        // create already saves user
      }

      // Seed 10 Clients
      for (let i = 0; i < 10; i++) {
        const fName = firstNames[Math.floor(Math.random() * firstNames.length)];
        const lName = lastNames[Math.floor(Math.random() * lastNames.length)];
        const email = `client${Date.now()}${Math.floor(Math.random() * 1000)}${i}@gmail.com`;
        const fullName = `${fName} ${lName} client ${Date.now()} ${i}`;
        const profile = await this.profilesRepository.create({
          fullName,
          city: 'Lagos',
          isVerified: false,
          verificationStatus: VerificationStatus.UNSUBMITTED,
        });

        await this.usersRepository.create({
          email,
          username: await this.generateUsername(fullName),
          password: hashedPassword,
          role: UserRole.CLIENT,
          isActive: true,
          profile,
        });
      }

      return { message: 'Seeding successful' };
    } catch (error) {
      console.error('❌ Seeding error:', error.message);
      return { success: false, message: 'Seeding failed', error: error.message };
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }

  async findWithPassword(email: string): Promise<User | null> {
    return this.usersRepository.findWithPassword(email);
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
      relations: ['profile', 'profile.practiceAreas', 'profile.feeRange', 'profile.certifications', 'profile.caseHistories'],
    });
  }

  async create(userData: Partial<User>, profileData: Partial<Profile>): Promise<User> {
    const existing = await this.findByEmail(userData.email);
    if (existing) throw new ConflictException('User already exists');

    const profile = await this.profilesRepository.create(profileData);
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const username = userData.username || (await this.generateUsername(profileData.fullName || 'user'));

    const user = await this.usersRepository.create({
      ...userData,
      username,
      password: hashedPassword,
      profile: profile,
    });

    return user;
  }

  async updateProfile(userId: string, profileData: Partial<Profile>): Promise<Profile> {
    const user = await this.findById(userId);
    if (!user || !user.profile) throw new ConflictException('User or profile not found');

    // For updates, we usually want to use update() or save() on repository directly
    // BaseRepository.update uses findById which we haven't overridden here to include relations
    // but user.profile is already loaded via findById(userId)
    
    Object.assign(user.profile, profileData);
    return this.profilesRepository.save(user.profile);
  }

  async generateUsername(fullName: string): Promise<string> {
    const baseUsername = fullName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    let username = baseUsername;
    let counter = 1;
    let existing = await this.usersRepository.findOne({ where: { username } as any });

    while (existing) {
      username = `${baseUsername}-${counter}`;
      existing = await this.usersRepository.findOne({ where: { username } as any });
      counter++;
    }

    return username;
  }

  public async getUserInfoByUsername(username: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { username:username.toLowerCase() } as any,
      relations: ['profile', 'profile.practiceAreas', 'profile.feeRange', 'profile.certifications', 'profile.caseHistories'],
    });
  }

  public async getProfile(userId: string): Promise<User | null> {
    return await  this.usersRepository.findOne({
      where: { id: userId } as any,
      relations: ['profile', 'profile.practiceAreas', 'profile.feeRange', 'profile.certifications', 'profile.caseHistories'],
    });
  }

  async fixMissingUsernames(): Promise<void> {
    const usersWithMissingUsernames = await this.usersRepository.findAll({
      where: [
        { username: null },
        { username: "" },
      ] as any,
      relations: ['profile']
    });

    if (usersWithMissingUsernames.length === 0) return;

    console.log(`🛠 Fixing ${usersWithMissingUsernames.length} users with missing usernames...`);

    for (const user of usersWithMissingUsernames) {
      const baseName = user.profile?.fullName || user.email.split('@')[0];
      user.username = await this.generateUsername(baseName);
      await this.usersRepository.save(user);
    }

    console.log('✅ Missing usernames fixed successfully.');
  }
}
