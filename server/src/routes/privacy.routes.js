import express from 'express';
import * as privacyController from '../controllers/privacyController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @openapi
 * /users/{id}/privacy-settings:
 *   get:
 *     summary: Get user privacy settings
 *     description: Retrieve privacy settings for a user. Only the user themselves can view their privacy settings.
 *     tags:
 *       - Privacy
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID (must be authenticated user's ID)
 *     responses:
 *       200:
 *         description: Privacy settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PrivacySettings'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Can only view own privacy settings
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/:id/privacy-settings', privacyController.getPrivacySettings);

/**
 * @openapi
 * /users/{id}/privacy-settings:
 *   put:
 *     summary: Update user privacy settings
 *     description: Update privacy settings for a user. Only the user themselves can update their privacy settings.
 *     tags:
 *       - Privacy
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID (must be authenticated user's ID)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email_privacy:
 *                 type: string
 *                 enum: [public, friends, private]
 *                 example: private
 *                 description: Privacy level for email field
 *               phone_privacy:
 *                 type: string
 *                 enum: [public, friends, private]
 *                 example: private
 *                 description: Privacy level for phone field
 *               birth_date_privacy:
 *                 type: string
 *                 enum: [public, friends, private]
 *                 example: private
 *                 description: Privacy level for birth date field
 *               location_privacy:
 *                 type: string
 *                 enum: [public, friends, private]
 *                 example: public
 *                 description: Privacy level for location field
 *               bio_privacy:
 *                 type: string
 *                 enum: [public, friends, private]
 *                 example: public
 *                 description: Privacy level for bio field
 *               friends_list_privacy:
 *                 type: string
 *                 enum: [public, friends, private]
 *                 example: friends
 *                 description: Privacy level for friends list
 *               achievements_privacy:
 *                 type: string
 *                 enum: [public, friends, private]
 *                 example: public
 *                 description: Privacy level for achievements
 *     responses:
 *       200:
 *         description: Privacy settings updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Privacy settings updated successfully
 *                 settings:
 *                   $ref: '#/components/schemas/PrivacySettings'
 *       400:
 *         description: Invalid privacy level
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Can only update own privacy settings
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.put('/:id/privacy-settings', privacyController.updatePrivacySettings);

/**
 * @openapi
 * components:
 *   schemas:
 *     PrivacySettings:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: Privacy settings ID
 *         user_id:
 *           type: integer
 *           description: User ID
 *         email_privacy:
 *           type: string
 *           enum: [public, friends, private]
 *           description: Privacy level for email
 *         phone_privacy:
 *           type: string
 *           enum: [public, friends, private]
 *           description: Privacy level for phone
 *         birth_date_privacy:
 *           type: string
 *           enum: [public, friends, private]
 *           description: Privacy level for birth date
 *         location_privacy:
 *           type: string
 *           enum: [public, friends, private]
 *           description: Privacy level for location
 *         bio_privacy:
 *           type: string
 *           enum: [public, friends, private]
 *           description: Privacy level for bio
 *         friends_list_privacy:
 *           type: string
 *           enum: [public, friends, private]
 *           description: Privacy level for friends list
 *         achievements_privacy:
 *           type: string
 *           enum: [public, friends, private]
 *           description: Privacy level for achievements
 *         created_at:
 *           type: string
 *           format: date-time
 *         updated_at:
 *           type: string
 *           format: date-time
 *       example:
 *         id: 1
 *         user_id: 1
 *         email_privacy: private
 *         phone_privacy: private
 *         birth_date_privacy: private
 *         location_privacy: public
 *         bio_privacy: public
 *         friends_list_privacy: friends
 *         achievements_privacy: public
 *         created_at: 2024-01-01T00:00:00Z
 *         updated_at: 2024-01-01T00:00:00Z
 */

export default router;
